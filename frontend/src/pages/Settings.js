// src/pages/Settings.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import authService from '../services/authService';

const Settings = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Settings state
  const [settings, setSettings] = useState({
    // Notification settings
    emailNotifications: true,
    eventReminders: true,
    clubUpdates: true,
    
    // Preferences
    language: 'en',
    theme: 'light',
    
    // Privacy & Security
    profileVisibility: 'members',
    showEmail: false
  });

  // Load saved settings on component mount
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem('userSettings');
        if (savedSettings) {
          setSettings(prev => ({
            ...prev,
            ...JSON.parse(savedSettings)
          }));
        }
        
        // Also load user preferences if available
        const user = authService.getCurrentUser();
        if (user && user.preferences) {
          setSettings(prev => ({
            ...prev,
            ...user.preferences
          }));
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    
    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    setSaveSuccess(false);
    
    try {
      // Save to localStorage
      localStorage.setItem('userSettings', JSON.stringify(settings));
      
      // Update theme if changed
      if (settings.theme) {
        applyTheme(settings.theme);
      }
      
      // Update user preferences in auth service
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        await authService.updatePreferences({
          emailNotifications: settings.emailNotifications,
          eventReminders: settings.eventReminders,
          clubUpdates: settings.clubUpdates
        });
      }
      
      // Show success message
      setSaveSuccess(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
      
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const applyTheme = (theme) => {
    // Remove existing theme classes
    document.documentElement.classList.remove('theme-light', 'theme-dark');
    
    // Apply new theme
    if (theme === 'dark') {
      document.documentElement.classList.add('theme-dark');
    } else if (theme === 'light') {
      document.documentElement.classList.add('theme-light');
    } else {
      // Auto theme - use system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.add(prefersDark ? 'theme-dark' : 'theme-light');
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      alert('Account deletion requested. Please contact support for assistance.');
      // In a real app, you would call an API to delete the account
      // navigate('/contact');
    }
  };

  return (
    <Layout>
      <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
        <section style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
          <div className="container">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <h1><i className="fas fa-cog"></i> Settings</h1>
              <button 
                className="btn btn-primary"
                onClick={handleSaveSettings}
                disabled={loading}
              >
                <i className="fas fa-save"></i> 
                {loading ? ' Saving...' : ' Save Settings'}
              </button>
            </div>

            {saveSuccess && (
              <div style={{
                background: '#ecfdf5',
                border: '1px solid #10b981',
                color: '#065f46',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <i className="fas fa-check-circle"></i>
                Settings saved successfully!
              </div>
            )}

            {/* Notifications Card */}
            <div className="card" style={{ marginBottom: '2rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <i className="fas fa-bell"></i> Notifications
              </h3>
              
              <div className="form-control">
                <label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="checkbox"
                    id="emailNotifications"
                    name="emailNotifications"
                    checked={settings.emailNotifications}
                    onChange={handleChange}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span>Receive email notifications for new events</span>
                </label>
              </div>

              <div className="form-control">
                <label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="checkbox"
                    id="eventReminders"
                    name="eventReminders"
                    checked={settings.eventReminders}
                    onChange={handleChange}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span>Send me reminders before events</span>
                </label>
              </div>

              <div className="form-control">
                <label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="checkbox"
                    id="clubUpdates"
                    name="clubUpdates"
                    checked={settings.clubUpdates}
                    onChange={handleChange}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span>Notify me about club activities</span>
                </label>
              </div>
            </div>

            {/* Preferences Card */}
            <div className="card" style={{ marginBottom: '2rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <i className="fas fa-palette"></i> Preferences
              </h3>
              
              <div className="form-control">
                <label htmlFor="language" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Language</label>
                <select
                  id="language"
                  name="language"
                  value={settings.language}
                  onChange={handleChange}
                  style={{ 
                    width: '100%', 
                    maxWidth: '300px', 
                    padding: '0.75rem', 
                    border: '2px solid var(--border-color)', 
                    borderRadius: '8px',
                    fontSize: '1rem'
                  }}
                >
                  <option value="en">English</option>
                  <option value="th">ไทย (Thai)</option>
                </select>
              </div>

              <div className="form-control">
                <label htmlFor="theme" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Theme</label>
                <select
                  id="theme"
                  name="theme"
                  value={settings.theme}
                  onChange={handleChange}
                  style={{ 
                    width: '100%', 
                    maxWidth: '300px', 
                    padding: '0.75rem', 
                    border: '2px solid var(--border-color)', 
                    borderRadius: '8px',
                    fontSize: '1rem'
                  }}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">Auto</option>
                </select>
              </div>
            </div>

            {/* Privacy & Security Card */}
            <div className="card" style={{ marginBottom: '2rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <i className="fas fa-shield-alt"></i> Privacy & Security
              </h3>
              
              <div className="form-control">
                <label htmlFor="profileVisibility" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Profile Visibility</label>
                <select
                  id="profileVisibility"
                  name="profileVisibility"
                  value={settings.profileVisibility}
                  onChange={handleChange}
                  style={{ 
                    width: '100%', 
                    maxWidth: '300px', 
                    padding: '0.75rem', 
                    border: '2px solid var(--border-color)', 
                    borderRadius: '8px',
                    fontSize: '1rem'
                  }}
                >
                  <option value="public">Public</option>
                  <option value="members">Members Only</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <div className="form-control">
                <label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="checkbox"
                    id="showEmail"
                    name="showEmail"
                    checked={settings.showEmail}
                    onChange={handleChange}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span>Show my email on profile</span>
                </label>
              </div>

              <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                <button 
                  className="btn btn-danger"
                  onClick={handleDeleteAccount}
                  style={{ 
                    background: 'var(--error-color)',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <i className="fas fa-trash"></i> Delete Account
                </button>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  Permanently delete your account and all associated data
                </p>
              </div>
            </div>

            {/* Danger Zone - Additional settings */}
            <div className="card" style={{ border: '2px solid var(--error-color)' }}>
              <h3 style={{ color: 'var(--error-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <i className="fas fa-exclamation-triangle"></i> Danger Zone
              </h3>
              
              <div style={{ display: 'grid', gap: '1rem' }}>
                <button 
                  className="btn btn-outline"
                  onClick={() => navigate('/change-password')}
                  style={{ 
                    borderColor: 'var(--error-color)',
                    color: 'var(--error-color)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <i className="fas fa-key"></i> Change Password
                </button>
                
                <button 
                  className="btn btn-outline"
                  onClick={() => {
                    if (window.confirm('Clear all your local settings and preferences?')) {
                      localStorage.removeItem('userSettings');
                      window.location.reload();
                    }
                  }}
                  style={{ 
                    borderColor: 'var(--warning-color)',
                    color: 'var(--warning-color)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <i className="fas fa-eraser"></i> Clear Local Settings
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Settings;