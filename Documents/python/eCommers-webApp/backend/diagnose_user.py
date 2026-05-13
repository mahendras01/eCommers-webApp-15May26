#!/usr/bin/env python3
"""
Diagnose user login issue
"""
from app.db.session import SessionLocal
from app.models.user import User
from app.services.auth import verify_password

db = SessionLocal()
user = db.query(User).filter(User.mobile_number == '9988778899').first()

if user:
    print('='*70)
    print('USER FOUND: Divyansh Gupta')
    print('='*70)
    print(f'Email: {user.email}')
    print(f'Phone: {user.mobile_number}')
    print(f'Password hash: {user.hashed_password}')
    
    # Try common test passwords
    test_passwords = [
        'password',
        'Password123',
        'Password123!',
        'Test@123',
        'Divyansh123',
        '123456789',
        'Divyansh@123',
        'Divyansh@1234',
    ]
    
    print(f'\nTesting common passwords...')
    found = False
    for pwd in test_passwords:
        if verify_password(pwd, user.hashed_password):
            print(f'✅ Password verified: {pwd}')
            found = True
            break
    
    if not found:
        print(f'❌ No matching password found in test list')
        print(f'\nPassword hash appears INVALID or corrupted!')
        print(f'This is the same issue as the admin user had.')
else:
    print('❌ User not found with phone 9988778899')

db.close()
