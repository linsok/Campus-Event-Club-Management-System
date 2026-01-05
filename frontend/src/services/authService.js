import api from './api';

export const authService = {
  // Login user
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login/', { email, password });
      
      const { user, access, refresh } = response.data;
      
      // Store tokens and user
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      return { success: true, user };
    } catch (error) {
      console.error('Login error:', error.response?.data || error.message);
      
      // Check if 2FA is required
      if (error.response?.status === 401 && error.response?.data?.requires_2fa) {
        return { 
          success: false, 
          requires_2fa: true,
          user: error.response.data.user,
          message: 'Two-factor authentication required' 
        };
      }
      
      return { 
        success: false, 
        message: error.response?.data?.detail || error.response?.data?.error || 'Login failed' 
      };
    }
  },
  
  // Login with Google OAuth
  loginWithGoogle: async (googleToken) => {
    try {
      console.log('🔍 Sending Google token to backend...');
      const response = await api.post('/auth/google/', { token: googleToken });
      
      console.log('🔍 Backend response:', response.data);
      
      const { user, access, refresh, is_new_user } = response.data;
      
      console.log('🔍 Parsed response data:', { user, access: access.substring(0, 20) + '...', refresh: refresh.substring(0, 20) + '...', is_new_user });
      
      // Store tokens and user
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      console.log('✅ Tokens and user stored in localStorage');
      
      // Trigger storage event to update AuthProvider
      window.dispatchEvent(new Event('storage'));
      console.log('🔄 Dispatched storage event to update AuthProvider');
      
      return { success: true, user, is_new_user };
    } catch (error) {
      console.error('❌ Google login error:', error.response?.data || error.message);
      
      // Handle specific Google OAuth errors
      if (error.response?.status === 400) {
        const errorData = error.response.data;
        if (errorData.token) {
          return { 
            success: false, 
            message: 'Invalid Google token. Please try signing in again.' 
          };
        }
        if (errorData.error) {
          return { 
            success: false, 
            message: errorData.error 
          };
        }
      }
      
      return { 
        success: false, 
        message: error.response?.data?.error || 
                 error.response?.data?.detail || 
                 'Google login failed. Please try again.' 
      };
    }
  },
  
  // Reset password
  resetPassword: async (email) => {
    try {
      const response = await api.post('/auth/password-reset/', { email });
      
      return { 
        success: true, 
        message: response.data.message,
        demo_token: response.data.demo_token
      };
    } catch (error) {
      console.error('Password reset error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.response?.data?.error || 'Failed to send reset link' 
      };
    }
  },

  // Verify email code
  verifyEmailCode: async (code) => {
    try {
      const response = await api.post('/auth/verify-email-code/', { code });
      
      return {
        success: true,
        message: response.data.message,
        token: response.data.token
      };
    } catch (error) {
      console.error('Email code verification error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.response?.data?.error || 'Failed to verify code' 
      };
    }
  },

  // Reset password confirmation
  resetPasswordConfirm: async (token, newPassword) => {
    try {
      const response = await api.post('/auth/password-reset-confirm/', {
        token: token,
        new_password: newPassword
      });
      
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Password reset confirmation error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.response?.data?.error || 'Failed to reset password' 
      };
    }
  },

  // Verify 2FA code
  verify2FA: async (code, backupCode = null) => {
    try {
      const payload = backupCode ? { backup_code: backupCode } : { token: code };
      const response = await api.post('/auth/2fa/verify/', payload);
      
      const { user, access, refresh } = response.data;
      
      // Store tokens and user
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      return { success: true, user };
    } catch (error) {
      console.error('2FA verification error:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.error || 'Invalid verification code' 
      };
    }
  },
  
  // Setup 2FA
  setup2FA: async () => {
    try {
      const response = await api.post('/auth/2fa/setup/');
      return { success: true, ...response.data };
    } catch (error) {
      console.error('2FA setup error:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.error || '2FA setup failed' 
      };
    }
  },
  
  // Disable 2FA
  disable2FA: async (token) => {
    try {
      await api.post('/auth/2fa/disable/', { token });
      return { success: true };
    } catch (error) {
      console.error('2FA disable error:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.error || '2FA disable failed' 
      };
    }
  },
  
  // Register new user
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register/', userData);
      
      // If we get tokens back, user is automatically logged in
      if (response.data.access && response.data.refresh) {
        const { user, access, refresh } = response.data;
        
        // Store tokens and user
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        return { 
          success: true, 
          user,
          requiresVerification: false
        };
      }
      
      // If no tokens but we have a success message, email verification might be required
      if (response.data.detail) {
        return { 
          success: true, 
          requiresVerification: true,
          message: response.data.detail
        };
      }
      
      return { 
        success: true, 
        requiresVerification: true,
        message: 'Registration successful! Please check your email to verify your account.'
      };
      
    } catch (error) {
      console.error('Registration error:', error);
      const errorData = error.response?.data;
      let message = 'Registration failed. Please check your information and try again.';
      
      if (errorData) {
        if (errorData.detail) {
          message = errorData.detail;
        } else if (typeof errorData === 'object') {
          // Handle field errors
          const errorMessages = [];
          for (const [field, errors] of Object.entries(errorData)) {
            if (Array.isArray(errors)) {
              errorMessages.push(`${field}: ${errors.join(', ')}`);
            } else if (typeof errors === 'string') {
              errorMessages.push(errors);
            } else if (errors && typeof errors === 'object') {
              // Handle nested errors
              for (const [nestedField, nestedError] of Object.entries(errors)) {
                if (Array.isArray(nestedError)) {
                  errorMessages.push(`${nestedField}: ${nestedError.join(', ')}`);
                } else {
                  errorMessages.push(`${nestedField}: ${nestedError}`);
                }
              }
            }
          }
          message = errorMessages.join('\n');
        } else if (typeof errorData === 'string') {
          message = errorData;
        }
      } else if (error.message) {
        message = error.message;
      }
      
      return { 
        success: false, 
        message: message,
        error: error
      };
    }
  },
  
  // Logout user
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token'); // Remove old token key if exists
    localStorage.removeItem('user'); // Remove old user key if exists
    return { success: true };
  },
  
  // Get current user
  getCurrentUser: () => {
    try {
      const userStr = localStorage.getItem('currentUser') || localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  },
  
  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    return !!token;
  },
  
  // Get auth token
  getToken: () => {
    return localStorage.getItem('access_token') || localStorage.getItem('token');
  },
  
  // Update user profile
  updateProfile: async (updates) => {
    try {
      const response = await api.patch('/api/auth/profile/', updates);
      const user = response.data;
      
      // Update stored user
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      return { success: true, user };
    } catch (error) {
      console.error('Update error:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Update failed' 
      };
    }
  },
  
  // Change password
  changePassword: async (oldPassword, newPassword, confirmPassword) => {
    try {
      await api.post('/auth/change-password/', {
        old_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword
      });
      return { success: true };
    } catch (error) {
      console.error('Password change error:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.error || 'Password change failed' 
      };
    }
  },
  
  // Verify email
  verifyEmail: async (token) => {
    try {
      await api.post('/auth/verify-email/', { token });
      return { success: true };
    } catch (error) {
      console.error('Email verification error:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.error || 'Verification failed' 
      };
    }
  },
  
  // Resend email verification
  resendVerification: async () => {
    try {
      const response = await api.post('/auth/resend-verification/');
      return { success: true, ...response.data };
    } catch (error) {
      console.error('Resend verification error:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.error || 'Failed to resend verification' 
      };
    }
  },
  
  // Refresh token
  refreshToken: async () => {
    try {
      const refresh = localStorage.getItem('refresh_token');
      if (!refresh) {
        throw new Error('No refresh token available');
      }
      
      const response = await api.post('/auth/token/refresh/', { refresh });
      const { access } = response.data;
      
      localStorage.setItem('access_token', access);
      return { success: true, access };
    } catch (error) {
      console.error('Token refresh error:', error.response?.data || error.message);
      // Clear tokens on refresh failure
      authService.logout();
      return { success: false };
    }
  }
};

export default authService;