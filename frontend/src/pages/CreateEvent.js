// src/pages/CreateEvent.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import ChatbotWidget from '../components/Chatbot/ChatbotWidget';
import '../styles/style.css';

const CreateEvent = () => {
  const navigate = useNavigate();
  const [questionCounter, setQuestionCounter] = useState(0);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    club: '',
    date: '',
    time: '',
    endTime: '',
    venue: '',
    capacity: '',
    tags: '',
    requiresRegistration: true,
    requiresApproval: false,
    ticketType: 'free',
    ticketPrice: 0,
    expectedTickets: 0,
    organizerName: '',
    organizerPhone: '',
    suggestedDonation: 0,
    sponsorName: '',
    sponsorContact: '',
    generateQR: true
  });
  const [customQuestions, setCustomQuestions] = useState([]);
  const [imagePreview, setImagePreview] = useState('');
  const [khqrPreview, setKhqrPreview] = useState('');
  const [transactionPreview, setTransactionPreview] = useState('');
  const [posterImageUrl, setPosterImageUrl] = useState('');
  const [khqrImageUrl, setKhqrImageUrl] = useState('');
  const [transactionImageUrl, setTransactionImageUrl] = useState('');

  const fileInputRef = useRef(null);
  const khqrInputRef = useRef(null);
  const transactionInputRef = useRef(null);

  useEffect(() => {
    // Authentication check
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || user.role !== 'organizer') {
      alert('Only organizers can create events!');
      navigate('/dashboard');
      return;
    }

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('eventDate');
    if (dateInput) {
      dateInput.min = today;
    }

    // Load draft if exists
    const draft = localStorage.getItem('eventDraft');
    if (draft) {
      setFormData(JSON.parse(draft));
    }
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (name === 'ticketPrice' || name === 'expectedTickets') {
      calculateBudget();
    }
  };

  const handleImageUpload = (file, type) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target.result;
      if (type === 'poster') {
        setImagePreview(imageUrl);
        setPosterImageUrl(imageUrl);
      } else if (type === 'khqr') {
        setKhqrPreview(imageUrl);
        setKhqrImageUrl(imageUrl);
      } else if (type === 'transaction') {
        setTransactionPreview(imageUrl);
        setTransactionImageUrl(imageUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const calculateBudget = () => {
    const ticketPrice = parseFloat(formData.ticketPrice) || 0;
    const expectedTickets = parseInt(formData.expectedTickets) || 0;
    
    const expectedRevenue = ticketPrice * expectedTickets;
    const platformFee = expectedRevenue * 0.03;
    const netBudget = expectedRevenue - platformFee;

    return {
      expectedRevenue: expectedRevenue.toFixed(2),
      platformFee: platformFee.toFixed(2),
      netBudget: netBudget.toFixed(2)
    };
  };

  const addCustomQuestion = () => {
    const newId = questionCounter + 1;
    setQuestionCounter(newId);
    const newQuestion = {
      id: newId,
      text: '',
      type: 'text',
      required: true,
      options: []
    };
    setCustomQuestions(prev => [...prev, newQuestion]);
  };

  const removeQuestion = (id) => {
    setCustomQuestions(prev => prev.filter(q => q.id !== id));
  };

  const updateQuestion = (id, field, value) => {
    setCustomQuestions(prev => 
      prev.map(q => q.id === id ? { ...q, [field]: value } : q)
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate dates
    const eventDate = new Date(formData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (eventDate < today) {
      alert('Event date cannot be in the past!');
      return;
    }

    // Validate requirements based on ticket type
    if (formData.ticketType === 'paid') {
      if (!formData.ticketPrice || formData.ticketPrice <= 0) {
        alert('Please set a valid ticket price for paid events!');
        return;
      }
      if (!formData.organizerName || !formData.organizerPhone) {
        alert('Please provide organizer payment information!');
        return;
      }
      if (!khqrImageUrl) {
        alert('Please upload your KHQR code!');
        return;
      }
    } else if (formData.ticketType === 'donation') {
      if (formData.suggestedDonation < 0) {
        alert('Suggested donation cannot be negative!');
        return;
      }
    } else if (formData.ticketType === 'sponsored') {
      if (!formData.sponsorName || !formData.sponsorContact) {
        alert('Please provide sponsor information!');
        return;
      }
    }

    // Create event object
    const newEvent = {
      id: Date.now(),
      title: formData.title,
      description: formData.description,
      category: formData.category,
      club: formData.club,
      date: formData.date,
      time: formData.time,
      endTime: formData.endTime,
      venue: formData.venue,
      capacity: parseInt(formData.capacity),
      registered: 0,
      image: posterImageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400',
      status: 'published',
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      requiresRegistration: formData.requiresRegistration,
      requiresApproval: formData.requiresApproval,
      customQuestions: customQuestions.filter(q => q.text.trim()),
      registrations: [],
      ticketType: formData.ticketType,
      ticketPrice: formData.ticketType === 'paid' ? parseFloat(formData.ticketPrice) : 0,
      expectedTickets: formData.ticketType === 'paid' ? parseInt(formData.expectedTickets) : 0,
      organizerName: formData.organizerName || '',
      organizerPhone: formData.organizerPhone || '',
      khqrImage: khqrImageUrl || '',
      transactionProof: transactionImageUrl || '',
      paymentStatus: formData.ticketType === 'paid' ? 'pending' : 'not_required',
      suggestedDonation: formData.ticketType === 'donation' ? parseFloat(formData.suggestedDonation) : 0,
      sponsorName: formData.sponsorName || '',
      sponsorContact: formData.sponsorContact || '',
      generateQR: formData.generateQR
    };

    // Save event to localStorage
    const events = JSON.parse(localStorage.getItem('events')) || [];
    events.push(newEvent);
    localStorage.setItem('events', JSON.stringify(events));

    // Show success message
    let successMessage = 'Event created successfully!';
    switch(formData.ticketType) {
      case 'paid':
        successMessage = 'Event created successfully! Your payment setup is pending admin approval.';
        break;
      case 'free':
        successMessage = 'Free event created successfully! Participants can register immediately.';
        break;
      case 'donation':
        successMessage = 'Donation-based event created successfully! Participants can choose to donate.';
        break;
      case 'sponsored':
        successMessage = 'Sponsored event created successfully! The event is fully sponsored.';
        break;
    }

    alert(successMessage);
    navigate('/events');
  };

  const saveDraft = () => {
    localStorage.setItem('eventDraft', JSON.stringify(formData));
    alert('Draft saved successfully!');
  };

  const budget = calculateBudget();

  return (
    <div className="dashboard-body no-sidebar">
      <Navbar />
      
      <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
        <section style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
          <div className="container">
            <div className="page-header">
              <h1><i className="fas fa-calendar-plus"></i> Create New Event</h1>
              <button 
                type="button" 
                className="btn btn-outline" 
                onClick={() => navigate('/events')}
              >
                <i className="fas fa-times"></i> Cancel
              </button>
            </div>

            <div className="form-container">
              <form id="createEventForm" className="event-form" onSubmit={handleSubmit}>
                {/* Basic Information Section */}
                <div className="form-section">
                  <h3>Basic Information</h3>
                  <div className="form-group">
                    <label htmlFor="eventTitle">Event Title *</label>
                    <input
                      type="text"
                      id="eventTitle"
                      name="title"
                      placeholder="Enter event title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="eventDescription">Description *</label>
                    <textarea
                      id="eventDescription"
                      name="description"
                      rows="5"
                      placeholder="Describe your event..."
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="eventCategory">Category *</label>
                      <select
                        id="eventCategory"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="academic">Academic</option>
                        <option value="sports">Sports</option>
                        <option value="music">Music</option>
                        <option value="arts">Arts & Culture</option>
                        <option value="technology">Technology</option>
                        <option value="social">Social</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="eventClub">Organizing Club *</label>
                      <select
                        id="eventClub"
                        name="club"
                        value={formData.club}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Club</option>
                        <option value="tech-club">Tech Club</option>
                        <option value="music-society">Music Society</option>
                        <option value="sports-club">Sports Club</option>
                        <option value="art-club">Art Club</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Date & Time Section */}
                <div className="form-section">
                  <h3>Date & Time</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="eventDate">Event Date *</label>
                      <input
                        type="date"
                        id="eventDate"
                        name="date"
                        value={formData.date}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="eventTime">Start Time *</label>
                      <input
                        type="time"
                        id="eventTime"
                        name="time"
                        value={formData.time}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="eventEndTime">End Time *</label>
                      <input
                        type="time"
                        id="eventEndTime"
                        name="endTime"
                        value={formData.endTime}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Location & Capacity */}
                <div className="form-section">
                  <h3>Location & Capacity</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="eventVenue">Venue *</label>
                      <input
                        type="text"
                        id="eventVenue"
                        name="venue"
                        placeholder="e.g., Main Auditorium"
                        value={formData.venue}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="eventCapacity">Capacity *</label>
                      <input
                        type="number"
                        id="eventCapacity"
                        name="capacity"
                        placeholder="Max participants"
                        min="1"
                        value={formData.capacity}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Event Poster */}
                <div className="form-section">
                  <h3>Event Poster</h3>
                  <div className="form-group">
                    <label htmlFor="eventPoster">Upload Poster Image</label>
                    <div 
                      className="file-upload-area" 
                      id="fileUploadArea"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = 'var(--primary-color)';
                      }}
                      onDragLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border-color)';
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = 'var(--border-color)';
                        if (e.dataTransfer.files.length > 0) {
                          handleImageUpload(e.dataTransfer.files[0], 'poster');
                        }
                      }}
                    >
                      <i className="fas fa-cloud-upload-alt"></i>
                      <p>Drag & drop your image here or click to browse</p>
                      <input
                        type="file"
                        id="eventPoster"
                        ref={fileInputRef}
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleImageUpload(e.target.files[0], 'poster');
                          }
                        }}
                      />
                      <button type="button" className="btn btn-outline">
                        Choose File
                      </button>
                    </div>
                    {imagePreview && (
                      <div id="imagePreview" className="image-preview">
                        <img src={imagePreview} className="preview-image" alt="Preview" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Registration Settings */}
                <div className="form-section">
                  <h3>Registration Settings</h3>
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        id="requiresRegistration"
                        name="requiresRegistration"
                        checked={formData.requiresRegistration}
                        onChange={handleInputChange}
                      />
                      <span>Requires Registration</span>
                    </label>
                  </div>
                  
                  {formData.requiresRegistration && (
                    <div id="registrationSettings" style={{ marginTop: '1.5rem' }}>
                      <div className="form-group">
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            id="requiresApproval"
                            name="requiresApproval"
                            checked={formData.requiresApproval}
                            onChange={handleInputChange}
                          />
                          <span>Require Organizer Approval Before Joining</span>
                        </label>
                        <small className="form-hint">
                          When enabled, participants must wait for your approval before they can join
                        </small>
                      </div>
                      
                      <div className="form-group">
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            name="generateQR"
                            checked={formData.generateQR}
                            onChange={handleInputChange}
                          />
                          <span>Generate QR Code Tickets</span>
                        </label>
                      </div>

                      <div className="form-group">
                        <label htmlFor="ticketType">Ticket Type *</label>
                        <select
                          id="ticketType"
                          name="ticketType"
                          value={formData.ticketType}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="free">Free Event</option>
                          <option value="paid">Paid Event</option>
                          <option value="donation">Donation-Based Event</option>
                          <option value="sponsored">Sponsored Event</option>
                        </select>
                      </div>

                      {/* Paid Event Settings */}
                      {formData.ticketType === 'paid' && (
                        <div id="paymentSettings" style={{ display: 'block' }}>
                          <div className="form-row">
                            <div className="form-group">
                              <label htmlFor="ticketPrice">Ticket Price (USD) *</label>
                              <input
                                type="number"
                                id="ticketPrice"
                                name="ticketPrice"
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                value={formData.ticketPrice}
                                onChange={handleInputChange}
                              />
                            </div>
                            <div className="form-group">
                              <label htmlFor="expectedTickets">Expected Tickets *</label>
                              <input
                                type="number"
                                id="expectedTickets"
                                name="expectedTickets"
                                placeholder="100"
                                min="1"
                                value={formData.expectedTickets}
                                onChange={handleInputChange}
                              />
                            </div>
                          </div>

                          <div className="payment-summary" style={{ 
                            background: '#f8f9fa', 
                            padding: '1.5rem', 
                            borderRadius: '8px', 
                            border: '1px solid var(--border-color)' 
                          }}>
                            <h4 style={{ margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
                              <i className="fas fa-calculator"></i> Budget Summary
                            </h4>
                            <div style={{ 
                              display: 'grid', 
                              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                              gap: '1rem' 
                            }}>
                              <div>
                                <small style={{ color: 'var(--text-secondary)' }}>Expected Revenue</small>
                                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--success-color)' }}>
                                  ${budget.expectedRevenue}
                                </strong>
                              </div>
                              <div>
                                <small style={{ color: 'var(--text-secondary)' }}>Platform Fee (3%)</small>
                                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--warning-color)' }}>
                                  ${budget.platformFee}
                                </strong>
                              </div>
                              <div>
                                <small style={{ color: 'var(--text-secondary)' }}>Net Budget</small>
                                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--primary-color)' }}>
                                  ${budget.netBudget}
                                </strong>
                              </div>
                            </div>
                          </div>

                          <div className="form-group" style={{ marginTop: '1.5rem' }}>
                            <label>Payment Information</label>
                            <div className="payment-info-box" style={{ 
                              background: '#e3f2fd', 
                              padding: '1.5rem', 
                              borderRadius: '8px', 
                              border: '1px solid #2196f3' 
                            }}>
                              <h5 style={{ margin: '0 0 1rem 0', color: '#1976d2' }}>
                                <i className="fas fa-qrcode"></i> KHQR Payment Setup
                              </h5>
                              <div style={{ 
                                display: 'grid', 
                                gridTemplateColumns: '1fr 1fr', 
                                gap: '1rem', 
                                alignItems: 'start' 
                              }}>
                                <div>
                                  <label htmlFor="organizerName">Account Name *</label>
                                  <input
                                    type="text"
                                    id="organizerName"
                                    name="organizerName"
                                    placeholder="Your Name"
                                    value={formData.organizerName}
                                    onChange={handleInputChange}
                                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}
                                  />
                                </div>
                                <div>
                                  <label htmlFor="organizerPhone">Phone Number *</label>
                                  <input
                                    type="tel"
                                    id="organizerPhone"
                                    name="organizerPhone"
                                    placeholder="+855 12 345 678"
                                    value={formData.organizerPhone}
                                    onChange={handleInputChange}
                                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}
                                  />
                                </div>
                              </div>
                              <div className="form-group" style={{ marginTop: '1rem' }}>
                                <label htmlFor="khqrUpload">Upload KHQR Code</label>
                                <div 
                                  className="file-upload-area" 
                                  style={{ border: '2px dashed #2196f3', background: '#f3f8ff' }}
                                  onClick={() => khqrInputRef.current?.click()}
                                >
                                  <i className="fas fa-qrcode" style={{ fontSize: '2rem', color: '#2196f3' }}></i>
                                  <p>Upload your KHQR code image</p>
                                  <input
                                    type="file"
                                    id="khqrUpload"
                                    ref={khqrInputRef}
                                    accept="image/*"
                                    hidden
                                    onChange={(e) => {
                                      if (e.target.files?.[0]) {
                                        handleImageUpload(e.target.files[0], 'khqr');
                                      }
                                    }}
                                  />
                                  <button type="button" className="btn btn-outline">
                                    Choose KHQR Image
                                  </button>
                                </div>
                                {khqrPreview && (
                                  <div id="khqrPreview" className="image-preview">
                                    <img src={khqrPreview} className="preview-image" alt="KHQR Preview" />
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="form-group" style={{ marginTop: '1.5rem' }}>
                            <label htmlFor="transactionProof">Upload Transaction Proof (Sample)</label>
                            <div 
                              className="file-upload-area"
                              onClick={() => transactionInputRef.current?.click()}
                            >
                              <i className="fas fa-receipt"></i>
                              <p>Upload sample transaction screenshot for reference</p>
                              <input
                                type="file"
                                id="transactionProof"
                                ref={transactionInputRef}
                                accept="image/*"
                                hidden
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    handleImageUpload(e.target.files[0], 'transaction');
                                  }
                                }}
                              />
                              <button type="button" className="btn btn-outline">
                                Choose File
                              </button>
                            </div>
                            {transactionPreview && (
                              <div id="transactionPreview" className="image-preview">
                                <img src={transactionPreview} className="preview-image" alt="Transaction Proof" />
                              </div>
                            )}
                            <small style={{ color: 'var(--text-secondary)' }}>
                              This will be shown as an example to participants
                            </small>
                          </div>
                        </div>
                      )}

                      {/* Free Event Info */}
                      {formData.ticketType === 'free' && (
                        <div id="freeEventInfo" style={{ display: 'block', marginTop: '1.5rem' }}>
                          <div className="form-group" style={{ 
                            background: '#e8f5e8', 
                            padding: '1.5rem', 
                            borderRadius: '8px', 
                            border: '1px solid #4caf50' 
                          }}>
                            <h5 style={{ margin: '0 0 1rem 0', color: '#2e7d32' }}>
                              <i className="fas fa-gift"></i> Free Event Setup
                            </h5>
                            <p style={{ margin: '0', color: '#1b5e20' }}>
                              This event is completely free for participants. No payment processing will be required.
                              Participants can register directly and receive their tickets immediately.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Donation Event Info */}
                      {formData.ticketType === 'donation' && (
                        <div id="donationEventInfo" style={{ display: 'block', marginTop: '1.5rem' }}>
                          <div className="form-group" style={{ 
                            background: '#fff3e0', 
                            padding: '1.5rem', 
                            borderRadius: '8px', 
                            border: '1px solid #ff9800' 
                          }}>
                            <h5 style={{ margin: '0 0 1rem 0', color: '#e65100' }}>
                              <i className="fas fa-hand-holding-heart"></i> Donation-Based Event
                            </h5>
                            <p style={{ margin: '0 0 1rem 0', color: '#bf360c' }}>
                              Participants can choose to donate any amount they wish. Optional donations help support the event.
                            </p>
                            <div className="form-group">
                              <label htmlFor="suggestedDonation">Suggested Donation (USD)</label>
                              <input
                                type="number"
                                id="suggestedDonation"
                                name="suggestedDonation"
                                placeholder="5.00"
                                min="0"
                                step="0.01"
                                value={formData.suggestedDonation}
                                onChange={handleInputChange}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Sponsored Event Info */}
                      {formData.ticketType === 'sponsored' && (
                        <div id="sponsoredEventInfo" style={{ display: 'block', marginTop: '1.5rem' }}>
                          <div className="form-group" style={{ 
                            background: '#e1f5fe', 
                            padding: '1.5rem', 
                            borderRadius: '8px', 
                            border: '1px solid #03a9f4' 
                          }}>
                            <h5 style={{ margin: '0 0 1rem 0', color: '#01579b' }}>
                              <i className="fas fa-handshake"></i> Sponsored Event
                            </h5>
                            <p style={{ margin: '0 0 1rem 0', color: '#01579b' }}>
                              This event is fully sponsored and free for participants. No payment processing required.
                            </p>
                            <div className="form-group">
                              <label htmlFor="sponsorName">Sponsor Name</label>
                              <input
                                type="text"
                                id="sponsorName"
                                name="sponsorName"
                                placeholder="Company or Organization Name"
                                value={formData.sponsorName}
                                onChange={handleInputChange}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}
                              />
                            </div>
                            <div className="form-group">
                              <label htmlFor="sponsorContact">Sponsor Contact</label>
                              <input
                                type="text"
                                id="sponsorContact"
                                name="sponsorContact"
                                placeholder="Email or Phone"
                                value={formData.sponsorContact}
                                onChange={handleInputChange}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Custom Registration Questions */}
                      <div className="form-group" style={{ marginTop: '1.5rem' }}>
                        <label style={{ 
                          fontWeight: '600', 
                          fontSize: '1.05rem', 
                          marginBottom: '0.5rem', 
                          display: 'block' 
                        }}>
                          <i className="fas fa-clipboard-list"></i> Custom Registration Questions
                        </label>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                          Add custom questions to collect information from participants
                        </p>
                        
                        <div id="customQuestions">
                          {customQuestions.map(question => (
                            <div key={question.id} className="custom-question-item" style={{ 
                              background: '#f8f9fa', 
                              padding: '1.5rem', 
                              borderRadius: '8px', 
                              marginBottom: '1rem', 
                              border: '1px solid var(--border-color)' 
                            }}>
                              <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center', 
                                marginBottom: '1rem' 
                              }}>
                                <h4 style={{ margin: '0', fontSize: '1rem', color: 'var(--text-primary)' }}>
                                  Question {question.id}
                                </h4>
                                <button 
                                  type="button" 
                                  className="icon-btn" 
                                  onClick={() => removeQuestion(question.id)}
                                  style={{ color: 'var(--danger-color)' }}
                                >
                                  <i className="fas fa-trash"></i>
                                </button>
                              </div>
                              
                              <div className="form-group">
                                <label>Question Text *</label>
                                <input
                                  type="text"
                                  className="question-text"
                                  placeholder="Enter your question"
                                  value={question.text}
                                  onChange={(e) => updateQuestion(question.id, 'text', e.target.value)}
                                  required
                                  style={{ width: '100%', padding: '0.75rem', border: '2px solid var(--border-color)', borderRadius: '8px' }}
                                />
                              </div>
                              
                              <div className="form-group">
                                <label>Question Type *</label>
                                <select
                                  className="question-type"
                                  value={question.type}
                                  onChange={(e) => updateQuestion(question.id, 'type', e.target.value)}
                                  style={{ width: '100%', padding: '0.75rem', border: '2px solid var(--border-color)', borderRadius: '8px' }}
                                >
                                  <option value="text">Short Text</option>
                                  <option value="textarea">Long Text</option>
                                  <option value="select">Multiple Choice (Dropdown)</option>
                                  <option value="radio">Multiple Choice (Radio)</option>
                                  <option value="checkbox">Checkboxes</option>
                                  <option value="number">Number</option>
                                  <option value="email">Email</option>
                                  <option value="phone">Phone Number</option>
                                </select>
                              </div>
                              
                              {['select', 'radio', 'checkbox'].includes(question.type) && (
                                <div className="options-container" style={{ display: 'block' }}>
                                  <label>Options (one per line) *</label>
                                  <textarea
                                    className="question-options"
                                    rows="4"
                                    placeholder="Option 1\nOption 2\nOption 3"
                                    value={question.options?.join('\n') || ''}
                                    onChange={(e) => updateQuestion(question.id, 'options', e.target.value.split('\n').map(opt => opt.trim()).filter(opt => opt))}
                                    style={{ width: '100%', padding: '0.75rem', border: '2px solid var(--border-color)', borderRadius: '8px' }}
                                  />
                                </div>
                              )}
                              
                              <div className="form-group">
                                <label className="checkbox-label">
                                  <input
                                    type="checkbox"
                                    className="question-required"
                                    checked={question.required}
                                    onChange={(e) => updateQuestion(question.id, 'required', e.target.checked)}
                                  />
                                  <span>Required</span>
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <button 
                          type="button" 
                          className="btn btn-outline" 
                          onClick={addCustomQuestion}
                          style={{ marginTop: '1rem' }}
                        >
                          <i className="fas fa-plus"></i> Add Question
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Additional Details */}
                <div className="form-section">
                  <h3>Additional Details</h3>
                  <div className="form-group">
                    <label htmlFor="eventTags">Tags (comma separated)</label>
                    <input
                      type="text"
                      id="eventTags"
                      name="tags"
                      placeholder="e.g., workshop, networking, free"
                      value={formData.tags}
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
                    <i className="fas fa-check"></i> Publish Event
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

export default CreateEvent;