#!/usr/bin/env python3
"""
Test refresh token endpoint with proper session management
"""
import requests

print('='*60)
print('TESTING REFRESH TOKEN ENDPOINT')
print('='*60)

# Important: Create a session to maintain cookies
session = requests.Session()

# Step 1: Login to get a refresh token cookie
print('\n1. Logging in to get refresh token...')
login_response = session.post('http://localhost:8000/auth/login',
    json={'identifier': 'admin@test.com', 'password': 'StrongAdminP@ss1'}
)

print(f'   Status: {login_response.status_code}')
print(f'   Cookies from login: {dict(session.cookies)}')

if login_response.status_code != 200:
    print(f'❌ Login failed: {login_response.text}')
    exit(1)

# Step 2: Now call refresh with the session (which maintains cookies)
print('\n2. Calling /auth/refresh...')
refresh_response = session.post('http://localhost:8000/auth/refresh', json={})

print(f'   Status: {refresh_response.status_code}')

if refresh_response.status_code == 200:
    data = refresh_response.json()
    print(f'✅ Refresh successful!')
    print(f'   New access token: {data["access_token"][:30]}...')
else:
    print(f'❌ Refresh failed')
    print(f'   Response: {refresh_response.text}')

print('\n' + '='*60)
