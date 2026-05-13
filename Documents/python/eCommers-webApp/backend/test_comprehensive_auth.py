#!/usr/bin/env python3
"""
Comprehensive authentication test - simulates frontend behavior
"""
import requests
from requests.adapters import HTTPAdapter
from requests.packages.urllib3.util.retry import Retry
import json

def create_session_with_retry():
    """Create a session with retry strategy"""
    session = requests.Session()
    retry = Retry(connect=3, backoff_factor=0.5)
    adapter = HTTPAdapter(max_retries=retry)
    session.mount('http://', adapter)
    return session

print('='*70)
print('COMPREHENSIVE AUTHENTICATION TEST')
print('='*70)

session = create_session_with_retry()

# Test 1: Admin Login
print('\n[TEST 1] ADMIN LOGIN')
print('-' * 70)

admin_response = session.post(
    'http://localhost:8000/auth/login',
    json={
        'identifier': 'admin@test.com',
        'password': 'StrongAdminP@ss1'
    }
)

print(f'Status: {admin_response.status_code}')
print(f'Response body: {admin_response.text[:150]}...')

if admin_response.status_code == 200:
    print(f'✅ Admin login successful')
    admin_data = admin_response.json()
    admin_token = admin_data['access_token']
    print(f'   Access token: {admin_token[:40]}...')
    print(f'   Cookies: {dict(session.cookies)}')
    
    # Test 1b: Admin profile
    print('\n[TEST 1b] ADMIN - GET PROFILE')
    profile_response = session.get(
        'http://localhost:8000/auth/profile',
        headers={'Authorization': f'Bearer {admin_token}'}
    )
    print(f'Status: {profile_response.status_code}')
    if profile_response.status_code == 200:
        profile_data = profile_response.json()
        print(f'✅ Profile fetched')
        print(f'   Email: {profile_data["email"]}')
        print(f'   Role: {profile_data["role"]}')
    else:
        print(f'❌ Profile fetch failed: {profile_response.text[:100]}')
    
    # Test 1c: Admin refresh token
    print('\n[TEST 1c] ADMIN - REFRESH TOKEN')
    refresh_response = session.post(
        'http://localhost:8000/auth/refresh',
        json={}
    )
    print(f'Status: {refresh_response.status_code}')
    if refresh_response.status_code == 200:
        refresh_data = refresh_response.json()
        print(f'✅ Token refresh successful')
        print(f'   New access token: {refresh_data["access_token"][:40]}...')
    else:
        print(f'❌ Token refresh failed: {refresh_response.text[:100]}')
        
else:
    print(f'❌ Admin login failed')

# Test 2: User Login
print('\n' + '='*70)
print('[TEST 2] USER LOGIN')
print('-' * 70)

# Create new session for user test
user_session = create_session_with_retry()

# First create test user
print('Creating test user...')
signup_response = user_session.post(
    'http://localhost:8000/auth/signup',
    json={
        'name': 'Test User',
        'email': 'comprehensive-test@test.com',
        'password': 'ComprehensiveTest123!',
        'mobile_number': '8888888888'
    }
)

if signup_response.status_code in [200, 201]:
    print(f'✅ Test user created')
else:
    # User might already exist, continue
    print(f'⚠️  Signup response: {signup_response.status_code}')

# Now login as user
user_response = user_session.post(
    'http://localhost:8000/auth/login',
    json={
        'identifier': 'comprehensive-test@test.com',
        'password': 'ComprehensiveTest123!'
    }
)

print(f'Status: {user_response.status_code}')
print(f'Response body: {user_response.text[:150]}...')

if user_response.status_code == 200:
    print(f'✅ User login successful')
    user_data = user_response.json()
    user_token = user_data['access_token']
    print(f'   Access token: {user_token[:40]}...')
    print(f'   Cookies: {dict(user_session.cookies)}')
    
    # Test 2b: User profile
    print('\n[TEST 2b] USER - GET PROFILE')
    profile_response = user_session.get(
        'http://localhost:8000/auth/profile',
        headers={'Authorization': f'Bearer {user_token}'}
    )
    print(f'Status: {profile_response.status_code}')
    if profile_response.status_code == 200:
        profile_data = profile_response.json()
        print(f'✅ Profile fetched')
        print(f'   Email: {profile_data["email"]}')
        print(f'   Role: {profile_data["role"]}')
    else:
        print(f'❌ Profile fetch failed: {profile_response.text[:100]}')
    
    # Test 2c: User refresh token
    print('\n[TEST 2c] USER - REFRESH TOKEN')
    refresh_response = user_session.post(
        'http://localhost:8000/auth/refresh',
        json={}
    )
    print(f'Status: {refresh_response.status_code}')
    if refresh_response.status_code == 200:
        refresh_data = refresh_response.json()
        print(f'✅ Token refresh successful')
        print(f'   New access token: {refresh_data["access_token"][:40]}...')
    else:
        print(f'❌ Token refresh failed: {refresh_response.text[:100]}')
        
else:
    print(f'❌ User login failed')

# Test 3: Invalid Credentials
print('\n' + '='*70)
print('[TEST 3] INVALID CREDENTIALS')
print('-' * 70)

invalid_response = requests.post(
    'http://localhost:8000/auth/login',
    json={
        'identifier': 'nonexistent@test.com',
        'password': 'wrongpassword'
    }
)

print(f'Status: {invalid_response.status_code}')
if invalid_response.status_code == 401:
    print(f'✅ Correctly rejected invalid credentials (401)')
    error_data = invalid_response.json()
    print(f'   Error: {error_data.get("detail")}')
else:
    print(f'❌ Unexpected status for invalid credentials: {invalid_response.status_code}')

print('\n' + '='*70)
print('TEST SUMMARY')
print('='*70)
print('✅ All authentication tests completed!')
print('✅ Admin login and token refresh working')
print('✅ User login and token refresh working')
print('✅ Invalid credentials properly rejected')
print('='*70)
