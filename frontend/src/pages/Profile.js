// src/pages/Profile.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { toast } from '../utils/helpers';

function Profile() {
  const { user, updateUser, changePassword: authChangePassword } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    notifyEmail: '',
    notifyPref: 'all',
    about: '',
    studentId: '',
    faculty: '',
    year: '',
    orgName: '',
    orgCategory: '',
    orgPurpose: '',
    orgWebsite: '',
  });

  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  // Load profile data
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    loadProfile();
  }, [user, navigate]);

  const loadProfile = () => {
    if (!user) return;

    setFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      notifyEmail: user.preferences?.notifyEmail || user.email || '',
      notifyPref: user.preferences?.notifyPref || 'all',
      about: user.preferences?.about || '',
      studentId: user.studentId || '',
      faculty: user.faculty || '',
      year: user.year || '',
      orgName: user.orgName || '',
      orgCategory: user.orgCategory || '',
      orgPurpose: user.orgPurpose || '',
      orgWebsite: user.orgWebsite || '',
    });
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id.replace('pf', '').replace(/^./, c => c.toLowerCase())]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { id, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [id.replace('pf', '').replace(/^./, c => c.toLowerCase())]: value
    }));
  };

  const handleSaveProfile = () => {
    if (!user) return;

    const updatedUser = {
      ...user,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      preferences: {
        notifyEmail: formData.notifyEmail.trim(),
        notifyPref: formData.notifyPref,
        about: formData.about.trim()
      }
    };

    // Role-specific fields
    if (user.role === 'organizer') {
      updatedUser.orgName = formData.orgName.trim();
      updatedUser.orgCategory = formData.orgCategory.trim();
      updatedUser.orgPurpose = formData.orgPurpose.trim();
      updatedUser.orgWebsite = formData.orgWebsite.trim();
      // Clear student fields
      updatedUser.studentId = '';
      updatedUser.faculty = '';
      updatedUser.year = '';
    } else {
      updatedUser.studentId = formData.studentId.trim();
      updatedUser.faculty = formData.faculty.trim();
      updatedUser.year = formData.year.trim();
      // Clear organizer fields
      updatedUser.orgName = '';
      updatedUser.orgCategory = '';
      updatedUser.orgPurpose = '';
      updatedUser.orgWebsite = '';
    }

    updateUser(updatedUser);
    toast('Profile saved', 'success');
  };

  const handleChangePassword = () => {
    const { newPassword, confirmPassword } = passwordData;
    
    if (!newPassword) {
      toast('Enter a new password', 'error');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast('Passwords do not match', 'error');
      return;
    }
    
    if (newPassword.length < 8) {
      toast('Password must be at least 8 characters', 'error');
      return;
    }

    authChangePassword(newPassword);
    setPasswordData({ newPassword: '', confirmPassword: '' });
    toast('Password changed', 'success');
  };

  if (!user) {
    return null;
  }

  const isOrganizer = user.role === 'organizer';

  return (
    <section style={{ padding: 'calc(4rem + 60px) 2rem 4rem', minHeight: '100vh', background: 'var(--light-bg)' }}>
      <div className="container">
        <div className="page-header">
          <h1>Account & Settings</h1>
          <button className="btn btn-primary" onClick={handleSaveProfile}>
            <i className="fas fa-save"></i> Save Changes
          </button>
        </div>

        <div className="grid-2">
          {/* Basic Info Card */}
          <div className="card">
            <h3>Basic Info</h3>
            <div className="form-row">
              <div className="form-row">
                <div className="form-control">
                  <label>First Name</label>
                  <input 
                    id="pfFirstName" 
                    type="text" 
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-control">
                  <label>Last Name</label>
                  <input 
                    id="pfLastName" 
                    type="text" 
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-control">
                  <label>Email</label>
                  <input 
                    id="pfEmail" 
                    type="email" 
                    placeholder="Email" 
                    value={formData.email}
                    disabled
                  />
                </div>
              </div>
            </div>

            {/* Preferences Card */}
            <div className="card">
              <h3>Preferences</h3>
              <div className="form-row">
                <div className="form-control">
                  <label>Notification Email</label>
                  <input 
                    id="pfNotifyEmail" 
                    type="email" 
                    placeholder="notification@campus.edu"
                    value={formData.notifyEmail}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-control">
                  <label>Notifications</label>
                  <select 
                    id="pfNotifyPref"
                    value={formData.notifyPref}
                    onChange={handleInputChange}
                  >
                    <option value="all">All updates</option>
                    <option value="important">Only important</option>
                    <option value="none">None</option>
                  </select>
                </div>
              </div>
              <div className="form-control">
                <label>About</label>
                <textarea 
                  id="pfAbout" 
                  rows="4" 
                  placeholder="Tell us about yourself or your organization..."
                  value={formData.about}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          {/* Student-only Section */}
          {!isOrganizer && (
            <div className="card role-student-only">
              <h3>Student Details</h3>
              <div className="form-row">
                <div className="form-control">
                  <label>Student ID</label>
                  <input 
                    id="pfStudentId" 
                    type="text" 
                    placeholder="Student ID"
                    value={formData.studentId}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-control">
                  <label>Faculty</label>
                  <input 
                    id="pfFaculty" 
                    type="text" 
                    placeholder="Faculty"
                    value={formData.faculty}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-control">
                  <label>Year</label>
                  <input 
                    id="pfYear" 
                    type="number" 
                    min="1" 
                    max="8" 
                    placeholder="Year"
                    value={formData.year}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Organizer-only Section */}
          {isOrganizer && (
            <div className="card role-organizer-only">
              <h3>Organization Details</h3>
              <div className="form-row">
                <div className="form-control">
                  <label>Organization / Company</label>
                  <input 
                    id="pfOrgName" 
                    type="text" 
                    placeholder="e.g., Tech Club, ABC Company"
                    value={formData.orgName}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-control">
                  <label>Category</label>
                  <select 
                    id="pfOrgCategory"
                    value={formData.orgCategory}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Category</option>
                    <option value="academic">Academic</option>
                    <option value="sports">Sports</option>
                    <option value="arts">Arts & Culture</option>
                    <option value="tech">Technology</option>
                    <option value="business">Business</option>
                    <option value="social">Social</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-control" style={{ gridColumn: '1 / -1' }}>
                  <label>Purpose</label>
                  <textarea 
                    id="pfOrgPurpose" 
                    rows="3" 
                    placeholder="Describe your organization's mission and goals"
                    value={formData.orgPurpose}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-control" style={{ gridColumn: '1 / -1' }}>
                  <label>Website (Optional)</label>
                  <input 
                    id="pfOrgWebsite" 
                    type="url" 
                    placeholder="https://yourorganization.com"
                    value={formData.orgWebsite}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Security Card */}
          <div className="card">
            <h3>Security</h3>
            <div className="form-row">
              <div className="form-control">
                <label>New Password</label>
                <input 
                  id="pfNewPassword" 
                  type="password" 
                  placeholder="********"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                />
              </div>
              <div className="form-control">
                <label>Confirm Password</label>
                <input 
                  id="pfConfirmPassword" 
                  type="password" 
                  placeholder="********"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                />
              </div>
            </div>
            <button className="btn btn-outline" onClick={handleChangePassword}>
              <i className="fas fa-key"></i> Change Password
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Profile;