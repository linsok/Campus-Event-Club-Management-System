// src/pages/VerifyEmail.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [otp, setOtp] = useState(Array(6).fill(''));
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const inputRefs = useRef([]);
  const countdownInterval = useRef(null);

  // Get email from URL or localStorage
  const email = location.state?.email || localStorage.getItem('verifyEmail') || 'user@example.com';

  // Initialize OTP input refs
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, 6);
  }, []);

  // Handle countdown for resend
  useEffect(() => {
    if (resendCountdown > 0 && !canResend) {
      countdownInterval.current = setInterval(() => {
        setResendCountdown((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(countdownInterval.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownInterval.current) {
        clearInterval(countdownInterval.current);
      }
    };
  }, [resendCountdown, canResend]);

  // Handle OTP input change
  const handleOtpChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle paste
  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text/plain').trim();
    
    if (/^\d+$/.test(pasteData)) {
      const digits = pasteData.split('').slice(0, 6);
      const newOtp = [...otp];
      
      digits.forEach((digit, i) => {
        if (i < 6) {
          newOtp[i] = digit;
        }
      });
      
      setOtp(newOtp);
      
      // Focus next empty input or last input
      const emptyIndex = newOtp.findIndex(val => !val);
      if (emptyIndex !== -1) {
        inputRefs.current[emptyIndex]?.focus();
      } else {
        inputRefs.current[5]?.focus();
      }
    }
  };

  // Verify OTP
  const handleVerify = async (e) => {
    e.preventDefault();
    
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // For demo purposes, accept any 6-digit code
      // In real app, validate with backend
      console.log('Verifying OTP:', otpCode);
      
      setVerificationSuccess(true);
      
      // Save verification status
      localStorage.setItem('emailVerified', 'true');
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
      
    } catch (err) {
      setError('Invalid verification code. Please try again.');
      // Shake animation for error
      inputRefs.current.forEach(ref => {
        if (ref) {
          ref.classList.add('invalid');
          setTimeout(() => {
            ref.classList.remove('invalid');
          }, 500);
        }
      });
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResend = () => {
    if (!canResend) return;

    // Reset countdown
    setResendCountdown(30);
    setCanResend(false);
    setSuccessMessage('A new verification code has been sent to your email.');
    
    // Clear success message after 5 seconds
    setTimeout(() => {
      setSuccessMessage('');
    }, 5000);

    // In real app, call API to resend OTP
    console.log('Resending OTP to:', email);
  };

  // Check if OTP is complete
  const isOtpComplete = otp.every(digit => digit !== '');

  return (
    <div className="auth-container">
      <div className="auth-split">
        <div className="auth-illustration">
          <img 
            className="hero-art" 
            src="/img/otp-verification.jpg" 
            alt="Email Verification" 
            onError={(e) => {
              e.target.style.display = 'none';
              // Fallback icon
              const icon = document.createElement('div');
              icon.innerHTML = '<i class="fas fa-shield-alt" style="font-size: 10rem; color: var(--primary-color); opacity: 0.2;"></i>';
              e.target.parentNode.appendChild(icon);
            }}
          />
        </div>
        
        <div className="auth-panel">
          <div className="auth-box">
            <div className="auth-header">
              <div className="auth-logo">
                <img 
                  src="/img/logo1.png" 
                  alt="CluboraX Logo"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const icon = e.target.nextElementSibling;
                    if (icon) icon.style.display = 'inline-block';
                  }}
                />
                <i className="fas fa-shield-alt" style={{ display: 'none' }}></i>
              </div>
              <h2>Verify Your Email</h2>
              <p>
                We've sent a verification code to <strong>{email}</strong>
              </p>
            </div>

            {!verificationSuccess ? (
              <>
                {successMessage && (
                  <div style={{
                    background: '#ecfdf5',
                    border: '1px solid #10b981',
                    color: '#065f46',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    fontSize: '0.9rem'
                  }}>
                    <i className="fas fa-check-circle" style={{ marginRight: '0.5rem' }}></i>
                    {successMessage}
                  </div>
                )}

                <form onSubmit={handleVerify} className="auth-form">
                  <div className="otp-container" style={{ maxWidth: '420px', margin: '0 auto', padding: '0 1rem' }}>
                    <div 
                      className="otp-inputs" 
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        gap: '0.75rem', 
                        margin: '2rem 0' 
                      }}
                    >
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          ref={el => inputRefs.current[index] = el}
                          type="text"
                          inputMode="numeric"
                          pattern="\d*"
                          maxLength="1"
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(index, e)}
                          onPaste={index === 0 ? handlePaste : undefined}
                          className={`otp-input ${digit ? 'filled' : ''}`}
                          style={{
                            width: '100%',
                            height: '60px',
                            textAlign: 'center',
                            fontSize: '1.5rem',
                            fontWeight: '600',
                            border: '2px solid #e2e8f0',
                            borderRadius: '8px',
                            background: '#ffffff',
                            transition: 'all 0.2s ease'
                          }}
                          disabled={loading}
                        />
                      ))}
                    </div>

                    {error && (
                      <div style={{
                        color: '#ef4444',
                        textAlign: 'center',
                        marginBottom: '1rem',
                        padding: '0.5rem',
                        animation: 'shake 0.5s ease-in-out'
                      }}>
                        <i className="fas fa-exclamation-circle" style={{ marginRight: '0.5rem' }}></i>
                        {error}
                      </div>
                    )}

                    {loading && (
                      <div style={{ textAlign: 'center', margin: '1rem 0' }}>
                        <i className="fas fa-circle-notch fa-spin" style={{ fontSize: '1.5rem', color: '#0ea5e9' }}></i>
                        <p style={{ color: '#64748b', marginTop: '0.5rem' }}>Verifying code...</p>
                      </div>
                    )}

                    <div className="resend-otp" style={{ textAlign: 'center', margin: '1.5rem 0' }}>
                      <p style={{ color: '#64748b', marginBottom: '1rem' }}>
                        Didn't receive a code?{' '}
                        <a 
                          href="#" 
                          onClick={(e) => {
                            e.preventDefault();
                            handleResend();
                          }}
                          style={{ 
                            color: canResend ? '#0ea5e9' : '#94a3b8',
                            fontWeight: '500',
                            textDecoration: 'none',
                            cursor: canResend ? 'pointer' : 'not-allowed'
                          }}
                        >
                          Resend code{' '}
                          {!canResend && (
                            <span style={{ display: 'inline-block', minWidth: '20px', fontWeight: '600', color: '#0ea5e9' }}>
                              ({resendCountdown})
                            </span>
                          )}
                        </a>
                      </p>
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-primary btn-block"
                      disabled={!isOtpComplete || loading}
                      style={{ 
                        opacity: !isOtpComplete || loading ? 0.7 : 1,
                        cursor: !isOtpComplete || loading ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <span className="btn-text">
                        {loading ? 'Verifying...' : 'Verify Email'}
                      </span>
                      <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <i className="fas fa-check-circle" style={{ 
                  fontSize: '4rem', 
                  color: '#10b981', 
                  marginBottom: '1.5rem',
                  animation: 'bounce 1s ease-in-out'
                }}></i>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#0f766e' }}>
                  Email Verified Successfully!
                </h3>
                <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                  Your email has been successfully verified. Redirecting to dashboard...
                </p>
                <Link to="/dashboard" className="btn btn-primary">
                  Go to Dashboard
                </Link>
              </div>
            )}

            <div className="auth-footer">
              <p>Having trouble? <Link to="/contact">Contact support</Link></p>
              <Link to="/login" className="back-home">
                <i className="fas fa-arrow-left"></i> Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          50% { transform: translateX(5px); }
          75% { transform: translateX(-5px); }
        }
        
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-20px); }
          60% { transform: translateY(-10px); }
        }
        
        .otp-input:focus {
          border-color: #0ea5e9 !important;
          box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.2) !important;
          outline: none !important;
        }
        
        .otp-input.filled {
          border-color: #10b981 !important;
          background-color: #f0fdf4 !important;
        }
        
        .otp-input.invalid {
          border-color: #ef4444 !important;
          animation: shake 0.5s ease-in-out !important;
        }
        
        .fa-spin {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default VerifyEmail;