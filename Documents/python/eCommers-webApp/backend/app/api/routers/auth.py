import re
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status, Request, Response
from sqlalchemy.orm import Session
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.models.refresh_token import RefreshToken
from app.schemas.token import Token
from app.schemas.user import UserCreate, UserLogin, UserRead
from app.services.auth import create_access_token, create_refresh_token, decode_refresh_token, hash_password, verify_password
from app.core.config import settings

router = APIRouter(prefix='/auth', tags=['Authentication'])

# Rate limiter for this router
limiter = Limiter(key_func=get_remote_address)

EMAIL_PATTERN = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')
PHONE_PATTERN = re.compile(r'^\d{10}$')


def is_email(identifier: str) -> bool:
    return bool(EMAIL_PATTERN.match(identifier))


def is_mobile(identifier: str) -> bool:
    return bool(PHONE_PATTERN.match(identifier))


@router.post('/signup', response_model=UserRead, status_code=status.HTTP_201_CREATED)
def signup(user_create: UserCreate, db: Session = Depends(get_db)):
    existing_email = db.query(User).filter(User.email == user_create.email).first()
    if existing_email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Email already registered')

    if user_create.mobile_number:
        existing_mobile = db.query(User).filter(User.mobile_number == user_create.mobile_number).first()
        if existing_mobile:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Mobile number already registered')

    user = User(
        name=user_create.name,
        email=user_create.email,
        mobile_number=user_create.mobile_number,
        hashed_password=hash_password(user_create.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post('/login')
@limiter.limit("5/minute")  # 5 login attempts per minute per IP
def login(request: Request, credentials: UserLogin, response: Response, db: Session = Depends(get_db)):
    identifier = credentials.identifier.strip()
    print(f"\n{'='*60}")
    print(f"🔐 LOGIN REQUEST")
    print(f"  Origin: {request.headers.get('origin', 'unknown')}")
    print(f"  User-Agent: {request.headers.get('user-agent', 'unknown')[:50]}")
    print(f"  Identifier: {identifier}")

    if is_email(identifier):
        user = db.query(User).filter(User.email == identifier).first()
    elif is_mobile(identifier):
        user = db.query(User).filter(User.mobile_number == identifier).first()
    else:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Invalid identifier format')

    if not user or not verify_password(credentials.password, user.hashed_password):
        print(f"  ❌ Authentication failed")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid credentials')

    access_token = create_access_token(subject=str(user.id))
    refresh_token_str = create_refresh_token(subject=str(user.id))

    # Store refresh token in DB
    refresh_token = RefreshToken(
        token=refresh_token_str,
        user_id=user.id,
        expires_at=datetime.utcnow() + timedelta(days=7)  # 7 days expiry
    )
    db.add(refresh_token)
    db.commit()

    # Set refresh token as httpOnly cookie
    is_secure = settings.environment == 'production'
    # FIX: SameSite=None requires Secure=True. Use Lax for dev, None for prod
    if is_secure:
        samesite_value = "none"
        secure_flag = True
    else:
        samesite_value = "lax"  # ✅ Development: HTTP localhost needs Lax, not None
        secure_flag = False
    
    print(f"  ✅ User authenticated: ID={user.id}, Email={user.email}")
    print(f"  🍪 Setting cookie:")
    print(f"     - httponly: True")
    print(f"     - secure: {secure_flag} (environment: {settings.environment})")
    print(f"     - samesite: {samesite_value} (dev=lax, prod=none)")
    print(f"     - max_age: {7 * 24 * 60 * 60}s (7 days)")
    print(f"     - path: /")
    print(f"     - domain: None (uses current domain)")
    
    response.set_cookie(
        key="refresh_token",
        value=refresh_token_str,
        httponly=True,
        secure=secure_flag,  # ✅ False in dev (http), True in prod (https)
        samesite=samesite_value,  # ✅ "lax" for dev (HTTP), "none" for prod (HTTPS)
        max_age=7 * 24 * 60 * 60,  # 7 days in seconds
        path="/"
    )
    print(f"  ✅ Cookie set successfully")
    print(f"{'='*60}\n")

    return {'access_token': access_token, 'token_type': 'bearer'}


@router.post('/refresh')
def refresh_token(request: Request, response: Response, db: Session = Depends(get_db)):
    print(f"\n{'='*60}")
    print(f"🔄 REFRESH TOKEN REQUEST")
    print(f"  Origin: {request.headers.get('origin', 'unknown')}")
    print(f"  Cookie header present: {'Cookie' in request.headers}")
    
    # Get all cookies from request
    all_cookies = request.cookies
    print(f"  Cookies received: {list(all_cookies.keys())}")
    
    # Get refresh token from httpOnly cookie
    refresh_token_str = request.cookies.get("refresh_token")
    
    if not refresh_token_str:
        print(f"  ❌ NO REFRESH TOKEN in cookies!")
        print(f"  Debug info:")
        print(f"     - Cookie header: {request.headers.get('cookie', 'MISSING')}")
        print(f"     - All cookies dict: {dict(all_cookies)}")
        print(f"  POSSIBLE CAUSES:")
        print(f"     1. Browser not sending cookies (check withCredentials on frontend)")
        print(f"     2. Cookie was never set on login (check login endpoint)")
        print(f"     3. CORS issue preventing cookie transmission")
        print(f"     4. Cookie domain/path mismatch")
        print(f"{'='*60}\n")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Refresh token missing')

    print(f"  ✅ Refresh token found in cookies")
    
    try:
        user_id = decode_refresh_token(refresh_token_str)
        print(f"  ✅ Token decoded successfully: user_id={user_id}")
    except Exception as e:
        print(f"  ❌ Token decode failed: {str(e)}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid refresh token')

    # Check if refresh token exists in DB and is not expired/revoked
    stored_token = db.query(RefreshToken).filter(
        RefreshToken.token == refresh_token_str,
        RefreshToken.expires_at > datetime.utcnow(),
        RefreshToken.is_revoked == False
    ).first()

    if not stored_token:
        print(f"  ❌ Token not found in DB or is expired/revoked")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Refresh token expired or invalid')

    print(f"  ✅ Token valid in DB")

    # ✅ REVOKE OLD TOKEN (token rotation)
    stored_token.is_revoked = True
    db.add(stored_token)
    db.flush()

    # Generate new tokens
    new_access_token = create_access_token(subject=user_id)
    new_refresh_token_str = create_refresh_token(subject=user_id)

    # Create NEW token record
    new_token_record = RefreshToken(
        token=new_refresh_token_str,
        user_id=int(user_id),
        expires_at=datetime.utcnow() + timedelta(days=7),
        is_revoked=False
    )
    db.add(new_token_record)
    db.commit()

    # Set new refresh token as httpOnly cookie
    is_secure = settings.environment == 'production'
    # FIX: SameSite=None requires Secure=True. Use Lax for dev, None for prod
    if is_secure:
        samesite_value = "none"
        secure_flag = True
    else:
        samesite_value = "lax"  # ✅ Development: HTTP localhost needs Lax, not None
        secure_flag = False
    
    print(f"  🍪 Setting new cookie:")
    print(f"     - httponly: True")
    print(f"     - secure: {secure_flag} (environment: {settings.environment})")
    print(f"     - samesite: {samesite_value} (dev=lax, prod=none)")

    response.set_cookie(
        key="refresh_token",
        value=new_refresh_token_str,
        httponly=True,
        secure=secure_flag,  # ✅ False in dev (http), True in prod (https)
        samesite=samesite_value,  # ✅ "lax" for dev (HTTP), "none" for prod (HTTPS)
        max_age=7 * 24 * 60 * 60,
        path="/"
    )
    
    print(f"  ✅ Tokens rotated and new cookie set")
    print(f"{'='*60}\n")

    return {'access_token': new_access_token, 'token_type': 'bearer'}


@router.post('/logout')
def logout(response: Response):
    # Clear the refresh token cookie
    is_secure = settings.environment == 'production'
    # FIX: SameSite=None requires Secure=True. Use Lax for dev, None for prod
    if is_secure:
        samesite_value = "none"
        secure_flag = True
    else:
        samesite_value = "lax"  # ✅ Development: HTTP localhost needs Lax, not None
        secure_flag = False
    
    response.delete_cookie(
        key="refresh_token",
        path="/",
        httponly=True,
        secure=secure_flag,  # ✅ Respect environment setting
        samesite=samesite_value  # ✅ "lax" for dev, "none" for prod
    )
    return {'message': 'Logged out successfully'}


@router.get('/profile', response_model=UserRead)
def profile(current_user: User = Depends(get_current_user)):
    print(f"DEBUG: /auth/profile called for user: {current_user.id}")
    return current_user


@router.get('/test-auth')
def test_auth(current_user: User = Depends(get_current_user)):
    """Test endpoint to verify authentication is working"""
    print(f"DEBUG: /auth/test-auth called for user: {current_user.id}")
    return {'message': 'Auth working', 'user_id': current_user.id, 'user_email': current_user.email}
