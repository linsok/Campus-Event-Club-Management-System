#!/usr/bin/env python3
"""
Test Google OAuth Backend API
This script helps test the Google OAuth endpoint directly
"""

import requests
import json

def test_google_oauth_backend():
    """Test the Google OAuth backend endpoint"""
    
    print("🔧 Google OAuth Backend Test")
    print("=" * 50)
    
    # Test endpoint
    url = "http://localhost:8000/api/auth/google/"
    
    # You'll need to get a real Google token from the frontend
    print("📋 To test Google OAuth:")
    print("1. Go to: http://localhost:3001/login")
    print("2. Click 'Sign in with Google'")
    print("3. Complete the Google sign-in flow")
    print("4. Check browser console for the Google token")
    print("5. Copy the token and paste it below")
    print()
    
    # For now, let's test with a dummy token to see the error handling
    dummy_token = "dummy_token_for_testing"
    
    try:
        print(f"🌐 Testing endpoint: {url}")
        print(f"🔑 Using dummy token: {dummy_token}")
        
        response = requests.post(
            url,
            json={"token": dummy_token},
            headers={"Content-Type": "application/json"}
        )
        
        print(f"📊 Status Code: {response.status_code}")
        print(f"📄 Response: {response.text}")
        
        if response.status_code == 200:
            print("✅ Backend endpoint is working!")
        elif response.status_code == 400:
            print("⚠️  Backend received request but token is invalid (expected)")
            print("✅ This means the backend is processing requests correctly")
        else:
            print(f"❌ Unexpected status code: {response.status_code}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to backend server")
        print("🔧 Make sure Django server is running on http://localhost:8000")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_google_oauth_backend()
