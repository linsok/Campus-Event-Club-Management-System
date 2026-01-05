// src/components/Events/RegistrationConfirmation.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';

const RegistrationConfirmation = ({ event }) => {
  const navigate = useNavigate();
  const [qrUrl, setQrUrl] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Get current user
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    setUser(currentUser);
    
    // Generate QR code data
    const qrData = `EVENT:${event.id}|USER:${currentUser.id}|NAME:${currentUser.name || currentUser.firstName + ' ' + currentUser.lastName}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrData)}`;
    setQrUrl(qrCodeUrl);
    
    // Save registration to user's events
    saveRegistration(event.id, currentUser.id);
  }, [event, navigate]);

  const saveRegistration = (eventId, userId) => {
    // Get existing registrations
    const registrations = JSON.parse(localStorage.getItem('registrations')) || [];
    
    // Check if already registered
    const existingRegistration = registrations.find(
      r => r.eventId === eventId && r.userId === userId
    );
    
    if (!existingRegistration) {
      const newRegistration = {
        id: Date.now(),
        eventId,
        userId,
        registrationDate: new Date().toISOString(),
        status: 'confirmed',
        ticketId: `TICKET-${Date.now()}`,
        checkedIn: false
      };
      
      registrations.push(newRegistration);
      localStorage.setItem('registrations', JSON.stringify(registrations));
      
      // Update user's events
      const users = JSON.parse(localStorage.getItem('users')) || [];
      const userIndex = users.findIndex(u => u.id === userId);
      if (userIndex !== -1) {
        if (!users[userIndex].myEvents) {
          users[userIndex].myEvents = [];
        }
        if (!users[userIndex].myEvents.includes(eventId)) {
          users[userIndex].myEvents.push(eventId);
          localStorage.setItem('users', JSON.stringify(users));
        }
      }
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const handleDownloadQR = async () => {
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ticket-qr-${event.id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading QR:', error);
      window.open(qrUrl, '_blank');
    }
  };

  const handleOpenQR = () => {
    window.open(qrUrl, '_blank');
  };

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <i className="fas fa-spinner fa-spin"></i>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
      <section style={{ padding: '1.5rem 2rem 2.5rem' }}>
        <div className="container">
          <div className="card" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', flex: '0 0 auto' }}>
                <i className="fas fa-check-circle" style={{ fontSize: '1.8rem' }}></i>
              </div>
              <div style={{ flex: 1, minWidth: '260px' }}>
                <h1 style={{ margin: 0, fontSize: '1.6rem' }}>Registration Confirmed</h1>
                <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)' }}>
                  Your registration was successful. Save your QR code below.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => navigate('/events')} 
                  className="btn btn-outline"
                >
                  <i className="fas fa-calendar-alt"></i> Back to Events
                </button>
                <button 
                  onClick={() => navigate('/my-events')} 
                  className="btn btn-primary"
                >
                  <i className="fas fa-ticket-alt"></i> My Events
                </button>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', alignItems: 'start' }}>
              <div>
                <h3 style={{ marginTop: 0 }}><i className="fas fa-info-circle"></i> Event Information</h3>
                <div style={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem' }}>
                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    <div><strong>Title:</strong> {event.title}</div>
                    <div><strong>Date:</strong> {formatDate(event.date)}</div>
                    <div><strong>Time:</strong> {formatTime(event.time)} - {formatTime(event.endTime)}</div>
                    <div><strong>Venue:</strong> {event.venue}</div>
                    <div><strong>Organizer:</strong> {event.club}</div>
                    <div><strong>Attendee:</strong> {user.name || `${user.firstName} ${user.lastName}`}</div>
                    <div><strong>Registration Date:</strong> {new Date().toLocaleDateString()}</div>
                  </div>
                </div>
              </div>

              <div>
                <h3 style={{ marginTop: 0 }}><i className="fas fa-qrcode"></i> Your QR Code</h3>
                <div style={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem', textAlign: 'center' }}>
                  {qrUrl ? (
                    <>
                      <img 
                        src={qrUrl} 
                        alt="QR Code" 
                        style={{ width: '220px', height: '220px', objectFit: 'contain', borderRadius: '10px', background: '#f8fafc' }}
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/220x220?text=QR+Error';
                        }}
                      />
                      <p style={{ margin: '0.75rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Present this at the event entrance.
                      </p>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                        <button className="btn btn-outline" onClick={handleDownloadQR}>
                          <i className="fas fa-download"></i> Download QR
                        </button>
                        <button className="btn btn-primary" onClick={handleOpenQR}>
                          <i className="fas fa-up-right-from-square"></i> Open
                        </button>
                      </div>
                    </>
                  ) : (
                    <div style={{ padding: '2rem' }}>
                      <i className="fas fa-spinner fa-spin" style={{ fontSize: '1.5rem' }}></i>
                      <p>Generating QR code...</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: '10px' }}>
              <h4><i className="fas fa-lightbulb"></i> Important Information</h4>
              <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.5rem' }}>
                <li>Bring your QR code to the event for check-in</li>
                <li>Arrive at least 15 minutes before the event starts</li>
                <li>Keep this confirmation for your records</li>
                <li>Contact the organizer if you have questions</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RegistrationConfirmation;