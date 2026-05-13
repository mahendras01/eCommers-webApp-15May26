#!/usr/bin/env python3
"""
Test user login with phone number
"""
import requests

print('='*70)
print('TESTING USER LOGIN WITH PHONE NUMBER')
print('='*70)

session = requests.Session()

# Test 1: Login with phone number
print('\n[TEST 1] Login with phone number (9988778899)')
response = session.post('http://localhost:8000/auth/login',
    json={
        'identifier': '9988778899',
        'password': '123456789'
    }
)

print(f'Status: {response.status_code}')

if response.status_code == 200:
    data = response.json()
    print(f'✅ LOGIN SUCCESSFUL with phone number!')
    print(f'   Access token: {data["access_token"][:40]}...')
    print(f'   Cookies: {dict(session.cookies)}')
    
    # Test 2: Get profile
    print('\n[TEST 2] Get profile')
    token = data['access_token']
    profile_response = session.get('http://localhost:8000/auth/profile',
        headers={'Authorization': f'Bearer {token}'}
    )
    
    if profile_response.status_code == 200:
        profile = profile_response.json()
        print(f'✅ PROFILE FETCHED')
        print(f'   Name: {profile["name"]}')
        print(f'   Email: {profile["email"]}')
        print(f'   Phone: {profile["mobile_number"]}')
    else:
        print(f'❌ Profile fetch failed: {profile_response.status_code}')
    
    # Test 3: Refresh token
    print('\n[TEST 3] Refresh token')
    refresh_response = session.post('http://localhost:8000/auth/refresh', json={})
    
    if refresh_response.status_code == 200:
        print(f'✅ TOKEN REFRESH SUCCESSFUL')
        refresh_data = refresh_response.json()
        print(f'   New access token: {refresh_data["access_token"][:40]}...')
    else:
        print(f'❌ Refresh failed: {refresh_response.status_code}')
        print(f'   Response: {refresh_response.text}')
        
else:
    print(f'❌ LOGIN FAILED')
    print(f'   Status: {response.status_code}')
    print(f'   Response: {response.text}')

print('\n' + '='*70)

# Test 4: Login with email instead
print('\n[TEST 4] Login with email (dg5631129@gmail.com)')
session2 = requests.Session()
response = session2.post('http://localhost:8000/auth/login',
    json={
        'identifier': 'dg5631129@gmail.com',
        'password': '123456789'
    }
)

print(f'Status: {response.status_code}')

if response.status_code == 200:
    data = response.json()
    print(f'✅ LOGIN SUCCESSFUL with email!')
    print(f'   Access token: {data["access_token"][:40]}...')
else:
    print(f'❌ LOGIN FAILED: {response.status_code}')

print('\n' + '='*70)
