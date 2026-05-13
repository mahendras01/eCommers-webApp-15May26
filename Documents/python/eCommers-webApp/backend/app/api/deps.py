from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.user import User
from app.services.auth import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl='/auth/login')


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    print(f"DEBUG: get_current_user called with token: {token[:50] if token else 'NONE'}...")
    try:
        user_id = int(decode_access_token(token))
        print(f"DEBUG: Token decoded successfully, user_id: {user_id}")
    except Exception as e:
        print(f"DEBUG: Token decode failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid authentication credentials',
            headers={'WWW-Authenticate': 'Bearer'},
        )
    user = db.get(User, user_id)
    if not user:
        print(f"DEBUG: User not found for id: {user_id}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='User not found')
    print(f"DEBUG: User authenticated: {user.email}")
    return user


def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != 'admin':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Admin privileges are required to access this resource',
        )
    return current_user
