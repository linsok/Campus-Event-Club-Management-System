import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import authService from '../services/authService';
import '../components/Auth/EmailVerificationCode.css';

const EmailVerificationCode = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);

  // Get email from URL params or state
  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0 && !isVerified) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setCanResend(true);
    }
  }, [timeLeft, isVerified]);

  const handleCodeChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
    
    // Auto-verify when all digits are entered
    if (newCode.every(digit => digit !== '')) {
      handleVerifyCode(newCode.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-input-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleVerifyCode = async (codeToVerify) => {
    if (!codeToVerify || codeToVerify.length !== 6) {
      setError('Please enter a 6-digit code');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.verifyEmailCode(codeToVerify);
      
      if (response.success) {
        setSuccess('Code verified successfully!');
        setIsVerified(true);
        
        // Redirect to reset password page after 2 seconds
        setTimeout(() => {
          navigate(`/reset-password?token=${response.token}`);
        }, 2000);
      } else {
        setError(response.message || 'Invalid verification code');
      }
    } catch (err) {
      setError(err.message || 'Failed to verify code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email) {
      setError('Email address is required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await authService.resetPassword(email);
      
      if (response.success) {
        setSuccess('New verification code sent to your email');
        // Reset timer
        setTimeLeft(300);
        setCanResend(false);
        // Clear code inputs
        setCode(['', '', '', '', '', '']);
      } else {
        setError(response.message || 'Failed to resend code');
      }
    } catch (err) {
      setError(err.message || 'Failed to resend code');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (isVerified) {
    return (
      <div className="auth-container">
        <div className="auth-split">
          <div className="auth-illustration">
            <img 
              className="hero-art" 
              src="/images/login-signup.jpg" 
              alt="Email Verified"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
          
          <div className="auth-panel">
            <div className="auth-box">
              <div className="auth-header">
                <div className="auth-logo">
                  <img 
                    src="/images/logo1.png" 
                    alt="CluboraX Logo"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
                <h2>Email Verified!</h2>
                <p>Redirecting to reset password...</p>
              </div>

              <div className="success-message">
                <i className="fas fa-check-circle"></i>
                {success}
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
            src="/images/login-signup.jpg" 
            alt="Email Verification"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
        
        <div className="auth-panel">
          <div className="auth-box">
            <div className="auth-header">
              <div className="auth-logo">
                <img 
                  src="/images/logo1.png" 
                  alt="CluboraX Logo"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
              <h2>Enter Verification Code</h2>
              <p>We've sent a 6-digit code to {email || 'your email'}</p>
            </div>

            <form className="auth-form">
              <div className="verification-code-container">
                <div className="code-inputs">
                  {code.map((digit, index) => (
                    <input
                      key={index}
                      id={`code-input-${index}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleCodeChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="code-input"
                      disabled={isLoading}
                      autoFocus={index === 0}
                    />
                  ))}
                </div>
              </div>

              {error && (
                <div className="form-error">
                  <i className="fas fa-exclamation-circle"></i>
                  {error}
                </div>
              )}

              {success && (
                <div className="success-message">
                  <i className="fas fa-check-circle"></i>
                  {success}
                </div>
              )}

              <div className="resend-container">
                <p className="timer-text">
                  {timeLeft > 0 ? (
                    `Resend code in ${formatTime(timeLeft)}`
                  ) : (
                    "Didn't receive the code?"
                  )}
                </p>
                
                {(canResend || timeLeft === 0) && (
                  <button
                    type="button"
                    className="btn btn-link"
                    onClick={handleResendCode}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Sending...
                      </>
                    ) : (
                      'Resend Code'
                    )}
                  </button>
                )}
              </div>

              <button 
                type="button" 
                className="btn btn-primary btn-block"
                onClick={() => handleVerifyCode(code.join(''))}
                disabled={isLoading || code.some(digit => digit === '')}
              >
                {isLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Verifying...
                  </>
                ) : (
                  'Verify Code'
                )}
              </button>

              <div className="divider">
                <span>or</span>
              </div>

              <button 
                type="button" 
                className="btn btn-outline btn-block"
                onClick={() => navigate('/forgot-password')}
              >
                <i className="fas fa-arrow-left"></i> Back to Forgot Password
              </button>
            </form>

            <div className="auth-footer">
              <Link to="/login" className="back-home">
                <i className="fas fa-arrow-left"></i> Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationCode;
