// Test script to debug forgot password functionality
const axios = require('axios');

async function testForgotPassword() {
    try {
        console.log('Testing forgot password API...');
        
        const response = await axios.post('http://localhost:8000/api/auth/password-reset/', {
            email: 'soklin1220lin@gmail.com'
        });
        
        console.log('✅ API Response:', response.data);
        console.log('✅ Status:', response.status);
        
        if (response.data.success) {
            console.log('✅ Forgot password is working!');
        } else {
            console.log('❌ API returned success=false');
        }
        
    } catch (error) {
        console.error('❌ API Error:', error.response?.data || error.message);
        console.error('❌ Status:', error.response?.status);
    }
}

// Test the API
testForgotPassword();
