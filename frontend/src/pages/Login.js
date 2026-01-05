// src/pages/Login.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { authService } from '../services/authService';
import '../components/Auth/GoogleAuth.css';

function Login() {
  const [formData, setFormData] = useState({
    email: '',  // Changed to email to match Django backend
    password: '',
    remember: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const navigate = useNavigate();

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('access_token');  // Changed from 'token'
    const user = JSON.parse(localStorage.getItem('currentUser'));  // Changed from 'user'
    
    if (token && user) {
      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError(''); // Clear error on change
  };

  const handle2FAChange = (e) => {
    setTwoFactorCode(e.target.value);
    setError('');
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setLoading(true);
      setError('');
      
      if (!credentialResponse.credential) {
        throw new Error('No credential returned from Google');
      }
      
      console.log('🔍 Google credential received:', credentialResponse.credential.substring(0, 20) + '...');
      
      const result = await authService.loginWithGoogle(credentialResponse.credential);
      
      console.log('🔍 Google login result:', result);
      
      if (result.success) {
        console.log('✅ Google login successful!');
        console.log('🔍 Is new user:', result.is_new_user);
        
        // For both new and existing users, redirect to dashboard
        // New users can complete their profile later
        const user = authService.getCurrentUser();
        console.log('🔍 Current user:', user);
        console.log('🔍 User role:', user?.role);
        
        if (user?.role === 'admin') {
          console.log('🔄 Redirecting to admin dashboard...');
          navigate('/admin');
        } else if (user?.role === 'organizer') {
          console.log('🔄 Redirecting to organizer dashboard...');
          navigate('/organizer/dashboard');
        } else {
          console.log('🔄 Redirecting to student dashboard...');
          navigate('/dashboard');
        }
      } else {
        console.error('❌ Google login failed:', result.message);
        setError(result.message || 'Google login failed');
      }
    } catch (err) {
      console.error('❌ Google login error:', err);
      setError(err.message || 'Failed to sign in with Google. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleFailure = (error) => {
    console.error('Google sign in failed:', error);
    setError('Failed to sign in with Google. Please try again or use email login.');
  };

  const handle2FAVerification = async () => {
    if (!twoFactorCode.trim()) {
      setError('Please enter the 2FA code');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const result = await authService.verify2FA(twoFactorCode);
      
      if (result.success) {
        const user = authService.getCurrentUser();
        if (user?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(result.message || 'Invalid 2FA code');
      }
    } catch (err) {
      setError(err.message || '2FA verification failed');
      console.error('2FA error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.email || !formData.email.trim()) {
      setError('Please enter your email');
      setLoading(false);
      return;
    }

    if (!formData.password || !formData.password.trim()) {
      setError('Please enter your password');
      setLoading(false);
      return;
    }

    try {
      // Call auth service with email
      const result = await authService.login(formData.email, formData.password);
      
      if (result.success) {
        // Check if 2FA is required
        if (result.requires_2fa) {
          setShow2FA(true);
          setLoading(false);
          return;
        }
        
        // Show success notification
        alert('Login successful!');
        
        // Trigger storage event to update AuthProvider
        window.dispatchEvent(new Event('storage'));
        
        // Get user data
        const user = authService.getCurrentUser();
        
        // Redirect based on role
        setTimeout(() => {
          const intendedPath = localStorage.getItem('intendedPath');
          
          if (intendedPath && intendedPath !== '/login') {
            localStorage.removeItem('intendedPath');
            navigate(intendedPath);
          } else if (user?.role === 'admin') {
            navigate('/admin');
          } else if (user?.role === 'organizer') {
            navigate('/dashboard');
          } else {
            navigate('/dashboard');
          }
        }, 1000);
      } else {
        setError(result.message || 'Login failed');
      }
      
    } catch (err) {
      setError(err.message || 'Invalid email or password');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const handleBackToLogin = () => {
    setShow2FA(false);
    setTwoFactorCode('');
    setError('');
  };

  // 2FA Verification Form
  if (show2FA) {
    return (
      <div className="auth-container">
        <div className="auth-split">
          <div className="auth-illustration">
            <img 
              className="hero-art" 
              src="/img/login-signup.jpg" 
              alt="Campus Events" 
              onError={(e) => {
                e.target.style.display = 'none';
                const parent = e.target.parentElement;
                if (parent && !parent.querySelector('.fallback-illustration')) {
                  const fallback = document.createElement('div');
                  fallback.className = 'fallback-illustration';
                  fallback.innerHTML = `
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;">
                      <i class="fas fa-shield-alt" style="font-size: 4rem; color: #4f46e5; margin-bottom: 1rem;"></i>
                      <h3 style="color: #4f46e5; margin: 0;">Two-Factor Authentication</h3>
                      <p style="color: #6b7280; text-align: center;">Enter your verification code</p>
                    </div>
                  `;
                  parent.appendChild(fallback);
                }
              }}
            />
          </div>
          <div className="auth-panel">
            <div className="auth-box">
              <div className="auth-header">
                <div className="auth-logo">
                  <Link to="/">
                    <img 
                      src="/img/logo1.png" 
                      alt="ClubHub Logo" 
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (!e.target.nextSibling) {
                          const fallbackIcon = document.createElement('i');
                          fallbackIcon.className = 'fas fa-graduation-cap auth-logo-fallback';
                          fallbackIcon.style.fontSize = '2rem';
                          e.target.parentElement.appendChild(fallbackIcon);
                        } else {
                          e.target.nextSibling.style.display = 'inline-block';
                        }
                      }}
                    />
                    <i className="fas fa-graduation-cap" style={{ display: 'none' }}></i>
                  </Link>
                </div>
                <h2>Two-Factor Authentication</h2>
                <p>Enter the code from your authenticator app</p>
              </div>

              {error && (
                <div className="alert alert-error">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handle2FAVerification} className="auth-form">
                <div className="form-group">
                  <label htmlFor="2fa-code">Authentication Code</label>
                  <div className="input-group">
                    <i className="fas fa-shield-alt"></i>
                    <input
                      type="text"
                      id="2fa-code"
                      value={twoFactorCode}
                      onChange={handle2FAChange}
                      placeholder="Enter 6-digit code"
                      maxLength={6}
                      pattern="[0-9]{6}"
                      required
                      disabled={loading}
                      autoFocus
                    />
                  </div>
                  <small className="form-help">
                    Open your authenticator app and enter the 6-digit code
                  </small>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-block"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> Verifying...
                    </>
                  ) : (
                    <>
                      <span>Verify Code</span>
                      <i className="fas fa-check"></i>
                    </>
                  )}
                </button>

                <button 
                  type="button" 
                  className="btn btn-secondary btn-block"
                  onClick={handleBackToLogin}
                  disabled={loading}
                >
                  <i className="fas fa-arrow-left"></i> Back to Login
                </button>
              </form>

              <div className="auth-footer">
                <p>
                  Can't access your authenticator? 
                  <Link to="/help-center" style={{ marginLeft: '0.5rem' }}>
                    Get Help
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Loading overlay */}
        {loading && (
          <div className="loading-overlay">
            <div className="loading-spinner">
              <i className="fas fa-spinner fa-spin"></i>
              <p>Verifying...</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Regular Login Form
  return (
    <div className="auth-container">
      <div className="auth-split">
        <div className="auth-illustration">
          <img 
            className="hero-art" 
            src="/img/login-signup.jpg" 
            alt="Campus Events" 
            onError={(e) => {
              e.target.style.display = 'none';
              const parent = e.target.parentElement;
              if (parent && !parent.querySelector('.fallback-illustration')) {
                const fallback = document.createElement('div');
                fallback.className = 'fallback-illustration';
                fallback.innerHTML = `
                  <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;">
                    <i class="fas fa-graduation-cap" style="font-size: 4rem; color: #4f46e5; margin-bottom: 1rem;"></i>
                    <h3 style="color: #4f46e5; margin: 0;">Welcome Back!</h3>
                    <p style="color: #6b7280; text-align: center;">Sign in to access your dashboard</p>
                  </div>
                `;
                parent.appendChild(fallback);
              }
            }}
          />
        </div>
        <div className="auth-panel">
          <div className="auth-box">
            <div className="auth-header">
              <div className="auth-logo">
                <Link to="/">
                  <img 
                    src="/img/logo1.png" 
                    alt="ClubHub Logo" 
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (!e.target.nextSibling) {
                        const fallbackIcon = document.createElement('i');
                        fallbackIcon.className = 'fas fa-graduation-cap auth-logo-fallback';
                        fallbackIcon.style.fontSize = '2rem';
                        e.target.parentElement.appendChild(fallbackIcon);
                      } else {
                        e.target.nextSibling.style.display = 'inline-block';
                      }
                    }}
                  />
                  <i className="fas fa-graduation-cap" style={{ display: 'none' }}></i>
                </Link>
              </div>
              <h2>Welcome back</h2>
              <p>Sign in to continue to ClubHub</p>
            </div>

            {error && (
              <div className="alert alert-error">
                <i className="fas fa-exclamation-circle"></i>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-group">
                  <i className="fas fa-envelope"></i>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    required
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="input-group">
                  <i className="fas fa-lock"></i>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    disabled={loading}
                  >
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={formData.remember}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <span>Remember me</span>
                </label>
                <button 
                  type="button" 
                  className="forgot-password-btn"
                  onClick={handleForgotPassword}
                  disabled={loading}
                >
                  Forgot Password?
                </button>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Signing In...
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <i className="fas fa-arrow-right"></i>
                  </>
                )}
              </button>

              <div className="divider">
                <span>or continue with</span>
              </div>

              <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID'}>
                <div className="google-login-container">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleFailure}
                    useOneTap
                    auto_select={false}
                    text="continue_with"
                    size="large"
                    width="100%"
                    theme="outline"
                    shape="rectangular"
                    logo_alignment="left"
                    disabled={loading}
                  />
                </div>
              </GoogleOAuthProvider>

              <div className="demo-credentials">
                <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.875rem', marginTop: '1rem' }}>
                  <strong>Demo Credentials:</strong><br />
                  Admin: admin@campus.edu / Admin@123<br />
                  Student: student@test.edu / Student123<br />
                  Organizer: organizer@test.edu / Organizer123
                </p>
              </div>
            </form>

            <div className="auth-footer">
              <p>
                Don't have an account? 
                <Link to="/register" style={{ marginLeft: '0.5rem' }}>
                  Register here
                </Link>
              </p>
              <Link to="/" className="back-home">
                <i className="fas fa-arrow-left"></i> Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Loading overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <i className="fas fa-spinner fa-spin"></i>
            <p>Signing in...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;