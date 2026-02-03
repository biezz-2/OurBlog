#!/bin/bash

# Test Authentication API Endpoints
# Base URL
BASE_URL="http://127.0.0.1:8000/api/v1"

echo "================================"
echo "Testing Authentication API"
echo "================================"
echo ""

# Test 1: Register a new user
echo "1. Testing Registration..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "password_confirmation": "password123",
    "username": "testuser"
  }')

echo "Response: $REGISTER_RESPONSE"
TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"access_token":"[^"]*' | grep -o '[^"]*$')
echo "Token: $TOKEN"
echo ""

# Test 2: Login
echo "2. Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }')

echo "Response: $LOGIN_RESPONSE"
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | grep -o '[^"]*$')
echo "Token: $TOKEN"
echo ""

# Test 3: Get current user (Me)
echo "3. Testing Get Me..."
ME_RESPONSE=$(curl -s -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json")

echo "Response: $ME_RESPONSE"
echo ""

# Test 4: Update Profile
echo "4. Testing Update Profile..."
UPDATE_RESPONSE=$(curl -s -X PUT "$BASE_URL/users/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "This is my test bio",
    "website": "https://example.com"
  }')

echo "Response: $UPDATE_RESPONSE"
echo ""

# Test 5: Refresh Token
echo "5. Testing Token Refresh..."
REFRESH_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/refresh" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json")

echo "Response: $REFRESH_RESPONSE"
NEW_TOKEN=$(echo $REFRESH_RESPONSE | grep -o '"access_token":"[^"]*' | grep -o '[^"]*$')
echo "New Token: $NEW_TOKEN"
echo ""

# Test 6: Logout
echo "6. Testing Logout..."
LOGOUT_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer $NEW_TOKEN" \
  -H "Accept: application/json")

echo "Response: $LOGOUT_RESPONSE"
echo ""

echo "================================"
echo "All tests completed!"
echo "================================"
