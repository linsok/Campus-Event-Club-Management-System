import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import authService from '../services/authService';

const ResetPassword = () => {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isValidToken, setIsValidToken] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
      setIsValidToken(true);
    } else {
      setError('Invalid reset link. No token provided.');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!token || !password || !confirmPassword) {
      setError('All fields are required');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.resetPasswordConfirm(token, password);
      
      if (response.success) {
        setSuccess(response.message);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(response.message || 'Failed to reset password');
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isValidToken && token) {
    return (
      <div className="auth-container">
        <div className="auth-split">
          <div className="auth-illustration">
            <img 
              className="hero-art" 
              src="/img/login-signup.jpg" 
              alt="Password Reset" 
              onError={(e) => {
                e.target.style.display = 'none';
                const parent = e.target.parentElement;
                if (parent && !parent.querySelector('.fallback-illustration')) {
                  const fallback = document.createElement('div');
                  fallback.className = 'fallback-illustration';
                  fallback.innerHTML = `
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;">
                      <i class="fas fa-key" style="font-size: 4rem; color: #4f46e5; margin-bottom: 1rem;"></i>
                      <h3 style="color: #4f46e5; margin: 0;">Reset Password</h3>
                      <p style="color: #6b7280; text-align: center;">Enter your new password</p>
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
                <h2>Invalid Reset Link</h2>
                <p>The password reset link is invalid or has expired.</p>
                <Link to="/forgot-password" className="btn btn-outline">
                  <i className="fas fa-arrow-left"></i> Try Again
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-split">
        <div className="auth-illustration">
          <img 
            className="hero-art" 
            src="/img/login-signup.jpg" 
            alt="Password Reset" 
            onError={(e) => {
              e.target.style.display = 'none';
              const parent = e.target.parentElement;
              if (parent && !parent.querySelector('.fallback-illustration')) {
                const fallback = document.createElement('div');
                fallback.className = 'fallback-illustration';
                fallback.innerHTML = `
                  <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;">
                    <i class="fas fa-key" style="font-size: 4rem; color: #4f46e5; margin-bottom: 1rem;"></i>
                    <h3 style="color: #4f46e5; margin: 0;">Reset Password</h3>
                    <p style="color: #6b7280; text-align: center;">Enter your new password</p>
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
              <h2>Reset Password</h2>
              <p>Enter your new password below.</p>
            </div>

            {error && (
              <div className="alert alert-error">
                <i className="fas fa-exclamation-circle"></i>
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                <i className="fas fa-check-circle"></i>
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="password">New Password</label>
                <div className="input-group">
                  <i className="fas fa-lock"></i>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    disabled={isLoading}
                  />
                </div>
                <small className="form-help">
                  Password must be at least 8 characters long
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-group">
                  <i className="fas fa-lock"></i>
                  <input
                    type="password"
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Resetting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-key"></i> Reset Password
                  </>
                )}
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Remember your password? 
                <Link to="/login" style={{ marginLeft: '0.5rem' }}>
                  Back to Login
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Loading overlay */}
        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner">
              <i className="fas fa-spinner fa-spin"></i>
              <p>Resetting password...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
