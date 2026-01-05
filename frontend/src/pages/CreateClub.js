// src/pages/CreateClub.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import ChatbotWidget from '../components/Chatbot/ChatbotWidget';
import '../styles/style.css';

const CreateClub = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    mission: '',
    category: '',
    faculty: '',
    logo: '🎯',
    email: '',
    phone: '',
    website: '',
    requiresApproval: false,
    openMembership: true,
    activities: '',
    goals: ''
  });
  const [foundingMembers, setFoundingMembers] = useState([
    { name: '', id: '', email: '' }
  ]);
  const [draftLoaded, setDraftLoaded] = useState(false);

  useEffect(() => {
    // Authentication check
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'organizer') {
      alert('Only organizers can create clubs!');
      navigate('/clubs');
      return;
    }

    // Load draft if exists
    const draft = localStorage.getItem('clubDraft');
    if (draft && !draftLoaded) {
      const shouldLoad = window.confirm('You have a saved draft. Would you like to load it?');
      if (shouldLoad) {
        const data = JSON.parse(draft);
        setFormData(prev => ({
          ...prev,
          name: data.name || '',
          description: data.description || '',
          mission: data.mission || '',
          category: data.category || '',
          faculty: data.faculty || '',
          logo: data.logo || '🎯',
          email: data.email || ''
        }));
        setDraftLoaded(true);
      }
    }
  }, [navigate, draftLoaded]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const addMember = () => {
    setFoundingMembers(prev => [...prev, { name: '', id: '', email: '' }]);
  };

  const removeMember = (index) => {
    if (foundingMembers.length <= 1) {
      alert('You must have at least one founding member!');
      return;
    }
    setFoundingMembers(prev => prev.filter((_, i) => i !== index));
  };

  const updateMember = (index, field, value) => {
    setFoundingMembers(prev => 
      prev.map((member, i) => 
        i === index ? { ...member, [field]: value } : member
      )
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate founding members
    if (foundingMembers.length < 5) {
      alert('You need at least 5 founding members to create a club!');
      return;
    }

    // Validate all members have required fields
    const invalidMembers = foundingMembers.some(member => 
      !member.name.trim() || !member.id.trim() || !member.email.trim()
    );
    if (invalidMembers) {
      alert('Please fill in all required fields for founding members!');
      return;
    }

    // Get current user
    const user = JSON.parse(localStorage.getItem('currentUser'));

    // Create club object
    const clubs = JSON.parse(localStorage.getItem('clubs')) || [];
    const newClub = {
      id: Date.now(),
      name: formData.name,
      description: formData.description,
      mission: formData.mission,
      category: formData.category,
      faculty: formData.faculty,
      logo: formData.logo,
      contact: formData.email,
      phone: formData.phone,
      website: formData.website,
      members: foundingMembers.length,
      events: 0,
      founded: new Date().getFullYear(),
      requiresApproval: formData.requiresApproval,
      openMembership: formData.openMembership,
      activities: formData.activities,
      goals: formData.goals,
      foundingMembers: foundingMembers.filter(m => m.name.trim() && m.id.trim() && m.email.trim()),
      organizer: user.id,
      createdAt: new Date().toISOString()
    };

    // Save club
    clubs.push(newClub);
    localStorage.setItem('clubs', JSON.stringify(clubs));

    // Update user's clubs
    const updatedUser = {
      ...user,
      myClubs: [...(user.myClubs || []), newClub.id]
    };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    // Update users list
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex].myClubs = updatedUser.myClubs;
      localStorage.setItem('users', JSON.stringify(users));
    }

    // Clear draft
    localStorage.removeItem('clubDraft');

    alert('Club created successfully!');
    navigate(`/clubs?id=${newClub.id}`);
  };

  const saveDraft = () => {
    const draftData = {
      name: formData.name,
      description: formData.description,
      mission: formData.mission,
      category: formData.category,
      faculty: formData.faculty,
      logo: formData.logo,
      email: formData.email
    };
    
    localStorage.setItem('clubDraft', JSON.stringify(draftData));
    alert('Draft saved successfully!');
  };

  return (
    <div className="dashboard-body no-sidebar">
      <Navbar />
      
      <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
        <section style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
          <div className="container">
            <div className="page-header">
              <h1><i className="fas fa-users"></i> Create New Club</h1>
              <button 
                className="btn btn-outline" 
                onClick={() => navigate('/clubs')}
              >
                <i className="fas fa-times"></i> Cancel
              </button>
            </div>

            {/* Create Club Form */}
            <div className="form-container">
              <form id="createClubForm" className="event-form" onSubmit={handleSubmit}>
                {/* Basic Information Section */}
                <div className="form-section">
                  <h3>Basic Information</h3>
                  <div className="form-group">
                    <label htmlFor="clubName">Club Name *</label>
                    <input
                      type="text"
                      id="clubName"
                      name="name"
                      placeholder="Enter club name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="clubDescription">Description *</label>
                    <textarea
                      id="clubDescription"
                      name="description"
                      rows="4"
                      placeholder="Brief description of your club..."
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="clubMission">Mission Statement *</label>
                    <textarea
                      id="clubMission"
                      name="mission"
                      rows="4"
                      placeholder="What is the mission and purpose of your club?"
                      value={formData.mission}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="clubCategory">Category *</label>
                      <select
                        id="clubCategory"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="academic">Academic</option>
                        <option value="sports">Sports</option>
                        <option value="arts">Arts & Culture</option>
                        <option value="technology">Technology</option>
                        <option value="social">Social Service</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="clubFaculty">Faculty/Department *</label>
                      <select
                        id="clubFaculty"
                        name="faculty"
                        value={formData.faculty}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Faculty</option>
                        <option value="all">All Faculties</option>
                        <option value="engineering">Engineering</option>
                        <option value="science">Science</option>
                        <option value="arts">Arts</option>
                        <option value="business">Business</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Club Logo Section */}
                <div className="form-section">
                  <h3>Club Logo</h3>
                  <div className="form-group">
                    <label htmlFor="clubLogo">Club Logo/Icon *</label>
                    <div className="form-row" style={{ alignItems: 'center' }}>
                      <input
                        type="text"
                        id="clubLogo"
                        name="logo"
                        placeholder="Enter emoji (e.g., 🎨, 💻, ⚽)"
                        value={formData.logo}
                        onChange={handleInputChange}
                        required
                        style={{ flex: 1 }}
                      />
                      <div 
                        id="logoPreview" 
                        style={{ 
                          fontSize: '3rem', 
                          padding: '1rem', 
                          background: 'var(--light-bg)', 
                          borderRadius: '8px', 
                          minWidth: '80px', 
                          textAlign: 'center' 
                        }}
                      >
                        {formData.logo || '🎯'}
                      </div>
                    </div>
                    <small className="form-hint">Enter an emoji to represent your club</small>
                  </div>
                </div>

                {/* Contact Information Section */}
                <div className="form-section">
                  <h3>Contact Information</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="clubEmail">Contact Email *</label>
                      <input
                        type="email"
                        id="clubEmail"
                        name="email"
                        placeholder="club@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="clubPhone">Contact Phone</label>
                      <input
                        type="tel"
                        id="clubPhone"
                        name="phone"
                        placeholder="+1234567890"
                        value={formData.phone}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="clubWebsite">Website/Social Media</label>
                    <input
                      type="url"
                      id="clubWebsite"
                      name="website"
                      placeholder="https://example.com"
                      value={formData.website}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                {/* Founding Members Section */}
                <div className="form-section">
                  <h3>Founding Members</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    Add at least 5 founding members for your club
                  </p>
                  <div id="foundingMembers">
                    {foundingMembers.map((member, index) => (
                      <div 
                        key={index} 
                        className="member-item" 
                        style={{ 
                          display: 'grid', 
                          gridTemplateColumns: '1fr 1fr 1fr auto', 
                          gap: '0.5rem', 
                          marginBottom: '0.5rem', 
                          alignItems: 'center' 
                        }}
                      >
                        <input
                          type="text"
                          placeholder="Full Name"
                          className="member-name"
                          value={member.name}
                          onChange={(e) => updateMember(index, 'name', e.target.value)}
                          required
                        />
                        <input
                          type="text"
                          placeholder="Student ID"
                          className="member-id"
                          value={member.id}
                          onChange={(e) => updateMember(index, 'id', e.target.value)}
                          required
                        />
                        <input
                          type="email"
                          placeholder="Email"
                          className="member-email"
                          value={member.email}
                          onChange={(e) => updateMember(index, 'email', e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={() => removeMember(index)}
                          style={{ 
                            background: '#ef4444', 
                            color: 'white', 
                            border: 'none', 
                            padding: '0.5rem', 
                            borderRadius: '6px', 
                            cursor: 'pointer' 
                          }}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    onClick={addMember}
                    style={{ marginTop: '1rem' }}
                  >
                    <i className="fas fa-plus"></i> Add Member
                  </button>
                </div>

                {/* Membership Settings Section */}
                <div className="form-section">
                  <h3>Membership Settings</h3>
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        id="requiresApproval"
                        name="requiresApproval"
                        checked={formData.requiresApproval}
                        onChange={handleInputChange}
                      />
                      <span>Require Approval to Join</span>
                    </label>
                    <small className="form-hint">
                      When enabled, members must wait for approval before joining
                    </small>
                  </div>
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        id="openMembership"
                        name="openMembership"
                        checked={formData.openMembership}
                        onChange={handleInputChange}
                      />
                      <span>Open Membership</span>
                    </label>
                    <small className="form-hint">
                      Allow anyone to join the club
                    </small>
                  </div>
                </div>

                {/* Additional Information Section */}
                <div className="form-section">
                  <h3>Additional Information</h3>
                  <div className="form-group">
                    <label htmlFor="clubActivities">Planned Activities</label>
                    <textarea
                      id="clubActivities"
                      name="activities"
                      rows="4"
                      placeholder="Describe the activities and events your club plans to organize..."
                      value={formData.activities}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="clubGoals">Goals & Objectives</label>
                    <textarea
                      id="clubGoals"
                      name="goals"
                      rows="3"
                      placeholder="What are the main goals of your club?"
                      value={formData.goals}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    onClick={saveDraft}
                  >
                    <i className="fas fa-save"></i> Save as Draft
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <i className="fas fa-check"></i> Create Club
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>

      <ChatbotWidget />
    </div>
  );
};

export default CreateClub;