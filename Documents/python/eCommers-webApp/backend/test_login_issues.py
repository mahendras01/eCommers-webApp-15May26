#!/usr/bin/env python3
"""
Test script to diagnose login issues
"""
import requests
import time
import sys
import json

# Wait for server to be ready
print('Waiting for server...')
max_attempts = 30
for attempt in range(max_attempts):
    try:
        response = requests.get('http://localhost:8000/docs', timeout=2)
        if response.status_code == 200:
            print('✅ Server is ready!\n')
            break
    except:
        pass
    time.sleep(0.5)
    sys.stdout.write('.')
    sys.stdout.flush()
else:
    print('❌ Server not ready after 15 seconds')
    sys.exit(1)

# Test admin login
print('='*60)
print('ISSUE 1: TESTING ADMIN LOGIN')
print('='*60)

response = requests.post('http://localhost:8000/auth/login', 
    json={'identifier': 'admin@test.com', 'password': 'StrongAdminP@ss1'},
    headers={'Content-Type': 'application/json'}
)

print(f'Status: {response.status_code}')

if response.status_code == 200:
    data = response.json()
    print(f'✅ Admin login successful!')
    print(f'   Access token: {data["access_token"][:30]}...')
    print(f'   Cookies in response:')
    print(f'   {response.cookies}')
else:
    print(f'❌ Admin login failed')
    print(f'Response: {response.text}')

# Test user login
print('\n' + '='*60)
print('ISSUE 2: TESTING USER LOGIN')
print('='*60)

# First create a test user
print('1. Creating test user...')
signup_response = requests.post('http://localhost:8000/auth/signup',
    json={
        'name': 'Test User',
        'email': 'testuser@test.com',
        'password': 'TestPassword123!',
        'mobile_number': '9999999999'
    }
)

if signup_response.status_code in [200, 201]:
    print(f'✅ Test user created')
else:
    print(f'⚠️ Test user creation: {signup_response.status_code}')

# Now try to login as that user
print('\n2. Testing user login...')
response = requests.post('http://localhost:8000/auth/login',
    json={
        'identifier': 'testuser@test.com',
        'password': 'TestPassword123!'
    }
)

print(f'Status: {response.status_code}')

if response.status_code == 200:
    data = response.json()
    print(f'✅ User login successful!')
    print(f'   Access token: {data["access_token"][:30]}...')
else:
    print(f'❌ User login failed')
    print(f'Response: {response.text}')

print('\n' + '='*60)
