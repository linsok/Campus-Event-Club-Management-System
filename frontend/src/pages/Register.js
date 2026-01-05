import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';

function Register() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'student',
    password: '',
    confirmPassword: '',
    terms: false,
    
    // Student fields
    studentId: '',
    faculty: '',
    year: '',
    
    // Organizer fields
    orgName: '',
    orgType: '',
    orgCategory: '',
    orgPurpose: '',
    orgWebsite: '',
    orgIdFile: null
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [orgFileName, setOrgFileName] = useState('No file chosen');
  const [passwordMatch, setPasswordMatch] = useState(null);
  
  const navigate = useNavigate();

  // Check password strength
  useEffect(() => {
    const strength = checkPasswordStrength(formData.password);
    setPasswordStrength(strength);
  }, [formData.password]);

  // Check if passwords match
  useEffect(() => {
    if (formData.confirmPassword) {
      setPasswordMatch(formData.password === formData.confirmPassword);
    } else {
      setPasswordMatch(null);
    }
  }, [formData.password, formData.confirmPassword]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else if (type === 'file') {
      const file = files[0];
      if (file) {
        setFormData(prev => ({
          ...prev,
          [name]: file
        }));
        setOrgFileName(file.name);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
  };

  const handleRoleChange = (role) => {
    setFormData(prev => ({
      ...prev,
      role
    }));
  };

  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[a-z]/.test(password) && /[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    if (/(?=.*[a-z])(?=.*[A-Z])/.test(password)) strength += 1;
    return Math.min(strength, 4);
  };

  const getStrengthInfo = () => {
    const strengthTexts = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthColors = ['#ef4444', '#f59e0b', '#fbbf24', '#60a5fa', '#10b981'];
    return {
      text: strengthTexts[passwordStrength],
      color: strengthColors[passwordStrength]
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.terms) {
      setError('You must agree to the Terms of Service and Privacy Policy');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      setLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    if (passwordStrength < 2) {
      setError('Please choose a stronger password');
      setLoading(false);
      return;
    }

    // Role-specific validation
    if (formData.role === 'student') {
      if (!formData.studentId?.trim()) {
        setError('Please enter your Student ID');
        setLoading(false);
        return;
      }
      if (!formData.faculty?.trim()) {
        setError('Please select your Faculty/Department');
        setLoading(false);
        return;
      }
      if (!formData.year?.trim()) {
        setError('Please select your Year');
        setLoading(false);
        return;
      }
    } else if (formData.role === 'organizer') {
      if (!formData.orgName?.trim()) {
        setError('Please enter your Organization/Company name');
        setLoading(false);
        return;
      }
      if (!formData.orgType?.trim()) {
        setError('Please select Organization Type');
        setLoading(false);
        return;
      }
    }

    try {
      // Prepare user data for Django API
      const userData = {
        username: formData.email.split('@')[0],
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        confirm_password: formData.confirmPassword,
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        role: formData.role,
      };

      // Add role-specific fields
      if (formData.role === 'student') {
        userData.student_id = formData.studentId.trim();
        userData.faculty = formData.faculty;
        userData.year = formData.year;
      } else if (formData.role === 'organizer') {
        userData.org_name = formData.orgName.trim();
        userData.org_type = formData.orgType;
      }

      // Register user using Django API
      const result = await authService.register(userData);
      
      if (result.success) {
        if (result.requiresVerification) {
          localStorage.setItem('verifyEmail', formData.email);
          alert(result.message || 'Registration successful! Please check your email to verify your account.');
          navigate('/login');
        } else {
          localStorage.setItem('verifyEmail', formData.email);
          alert('Registration successful! Redirecting to dashboard...');
          navigate('/dashboard');
        }
      } else {
        setError(result.message || 'Registration failed. Please check your information and try again.');
      }
      
    } catch (err) {
      console.error('Registration error:', err);
      const errorMessage = err.response?.data?.detail || 
                          err.response?.data?.message || 
                          err.message || 
                          'An error occurred during registration. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const strengthInfo = getStrengthInfo();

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
                    alt="CluboraX Logo" 
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'inline-block';
                    }}
                  />
                  <i className="fas fa-graduation-cap" style={{ display: 'none' }}></i>
                </Link>
              </div>
              <h2>Create Account</h2>
              <p>Join our campus community</p>
            </div>

            {/* Role Selection Tabs */}
            <div className="role-selection">
              <div className="role-tabs">
                <button 
                  type="button"
                  className={`role-tab ${formData.role === 'student' ? 'active' : ''}`}
                  onClick={() => handleRoleChange('student')}
                >
                  <i className="fas fa-user-graduate"></i>
                  <span>I'm a Student</span>
                </button>
                <button 
                  type="button"
                  className={`role-tab ${formData.role === 'organizer' ? 'active' : ''}`}
                  onClick={() => handleRoleChange('organizer')}
                >
                  <i className="fas fa-users"></i>
                  <span>I'm an Organizer</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="alert alert-error">
                <i className="fas fa-exclamation-circle"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">First Name</label>
                  <div className="input-group">
                    <i className="fas fa-user"></i>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="First name"
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Last Name</label>
                  <div className="input-group">
                    <i className="fas fa-user"></i>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Last name"
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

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
                    placeholder="Enter your email"
                    required
                    disabled={loading}
                  />
                </div>
                <small className="form-hint">Use your university email if available</small>
              </div>

              {/* Student-specific fields */}
              {formData.role === 'student' && (
                <div style={{background: '#fff', padding: '20px', margin: '20px 0', border: '2px solid #007bff', borderRadius: '8px'}}>
                  <h4 style={{color: '#007bff', marginBottom: '15px'}}>Student Information</h4>
                  <div className="form-group">
                    <label htmlFor="studentId">Student ID</label>
                    <div className="input-group">
                      <i className="fas fa-id-card"></i>
                      <input
                        type="text"
                        id="studentId"
                        name="studentId"
                        value={formData.studentId}
                        onChange={handleChange}
                        placeholder="Enter your student ID"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="faculty">Faculty/Department</label>
                      <div className="input-group">
                        <i className="fas fa-university"></i>
                        <select
                          id="faculty"
                          name="faculty"
                          value={formData.faculty}
                          onChange={handleChange}
                          disabled={loading}
                        >
                          <option value="">Select Faculty</option>
                          <option value="engineering">Engineering</option>
                          <option value="science">Science</option>
                          <option value="arts">Arts</option>
                          <option value="business">Business</option>
                          <option value="medicine">Medicine</option>
                          <option value="law">Law</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="year">Year</label>
                      <div className="input-group">
                        <i className="fas fa-calendar-alt"></i>
                        <select
                          id="year"
                          name="year"
                          value={formData.year}
                          onChange={handleChange}
                          disabled={loading}
                        >
                          <option value="">Select Year</option>
                          <option value="1">Year 1</option>
                          <option value="2">Year 2</option>
                          <option value="3">Year 3</option>
                          <option value="4">Year 4</option>
                          <option value="graduate">Graduate</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Organizer-specific fields */}
              {formData.role === 'organizer' && (
                <div className="role-conditional role-organizer">
                  <div className="form-group">
                    <label htmlFor="orgName">Organization / Company Name</label>
                    <div className="input-group">
                      <i className="fas fa-building"></i>
                      <input
                        type="text"
                        id="orgName"
                        name="orgName"
                        value={formData.orgName}
                        onChange={handleChange}
                        placeholder="e.g., Tech Club, ABC Company"
                        disabled={loading}
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="orgType">Organization Type</label>
                    <div className="input-group">
                      <i className="fas fa-tag"></i>
                      <select
                        id="orgType"
                        name="orgType"
                        value={formData.orgType}
                        onChange={handleChange}
                        disabled={loading}
                      >
                        <option value="">Select Type</option>
                        <option value="club">Student Club</option>
                        <option value="department">University Department</option>
                        <option value="external">External Organization</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="orgCategory">Category</label>
                    <div className="input-group">
                      <i className="fas fa-tags"></i>
                      <select
                        id="orgCategory"
                        name="orgCategory"
                        value={formData.orgCategory}
                        onChange={handleChange}
                        disabled={loading}
                      >
                        <option value="">Select Category</option>
                        <option value="academic">Academic</option>
                        <option value="sports">Sports & Recreation</option>
                        <option value="arts">Arts & Culture</option>
                        <option value="tech">Technology</option>
                        <option value="business">Business & Entrepreneurship</option>
                        <option value="social">Social & Community</option>
                        <option value="professional">Professional Development</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="orgWebsite">Website (Optional)</label>
                    <div className="input-group">
                      <i className="fas fa-globe"></i>
                      <input
                        type="url"
                        id="orgWebsite"
                        name="orgWebsite"
                        value={formData.orgWebsite}
                        onChange={handleChange}
                        placeholder="https://yourorganization.com"
                        disabled={loading}
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="orgId">Organization ID/Proof (Optional)</label>
                    <div className="file-upload">
                      <input 
                        type="file" 
                        id="orgId" 
                        name="orgIdFile"
                        accept="image/*,.pdf" 
                        className="file-input" 
                        onChange={handleChange}
                        disabled={loading}
                      />
                      <label htmlFor="orgId" className="file-upload-label">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <span>Upload ID or Proof Document</span>
                        <small>Max. file size: 5MB (JPG, PNG, PDF)</small>
                      </label>
                      <div id="file-name" className="file-name">{orgFileName}</div>
                    </div>
                  </div>
                </div>
              )}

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
                    placeholder="Create password"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
                
                {/* Password Strength Indicator */}
                <div className="password-strength">
                  <div className="strength-meter">
                    {[...Array(4)].map((_, index) => (
                      <span 
                        key={index} 
                        className="strength-bar"
                        style={{
                          backgroundColor: index < passwordStrength ? strengthInfo.color : '#e5e7eb'
                        }}
                      ></span>
                    ))}
                  </div>
                  <small className="strength-text">
                    Password strength: <span style={{ color: strengthInfo.color }}>{strengthInfo.text}</span>
                  </small>
                </div>
                <small className="form-hint">Use at least 8 characters with a mix of letters, numbers & symbols</small>
              </div>
              
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-group">
                  <i className="fas fa-lock"></i>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={loading}
                  >
                    <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
                {passwordMatch !== null && (
                  <small className={`form-hint ${passwordMatch ? 'text-success' : 'text-error'}`}>
                    {passwordMatch ? 'Passwords match!' : 'Passwords do not match!'}
                  </small>
                )}
              </div>

              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="terms"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
                <label htmlFor="terms">
                  I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>
                </label>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Registering...
                  </>
                ) : (
                  'Register'
                )}
              </button>
            </form>

            <div className="auth-footer">
              <p>Already have an account? <Link to="/login">Login here</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
