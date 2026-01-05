// src/components/Events/EventModal.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const EventModal = ({ event, isOpen, onClose, currentUser, onRegister, onCancelRSVP, onViewDetails }) => {
  const navigate = useNavigate();
  
  if (!isOpen || !event) return null;

  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getEventStatus = (event) => {
    const percentage = (event.registered / event.capacity) * 100;
    if (percentage >= 100) return 'soldout';
    if (percentage >= 80) return 'filling';
    return 'available';
  };

  const status = getEventStatus(event);
  const isFull = status === 'soldout';
  const isRegistered = currentUser && currentUser.myEvents && currentUser.myEvents.includes(event.id);

  return (
    <div className="modal show" style={{ display: 'block' }}>
      <div className="modal-content modal-large">
        <span className="close" onClick={onClose}>&times;</span>
        <div className="event-detail">
          <img 
            src={event.image} 
            alt={event.title} 
            style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '12px', marginBottom: '1.5rem' }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/default-event.jpg';
            }}
          />
          <span className="event-category">{event.category}</span>
          <h2>{event.title}</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>{event.description}</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', margin: '1.5rem 0' }}>
            <div>
              <strong><i className="fas fa-calendar"></i> Date:</strong>
              <p>{formatDate(event.date)}</p>
            </div>
            <div>
              <strong><i className="fas fa-clock"></i> Time:</strong>
              <p>{formatTime(event.time)}{event.endTime ? ' - ' + formatTime(event.endTime) : ''}</p>
            </div>
            <div>
              <strong><i className="fas fa-map-marker-alt"></i> Venue:</strong>
              <p>{event.venue}</p>
            </div>
            <div>
              <strong><i className="fas fa-users"></i> Organized by:</strong>
              <p>{event.club}</p>
            </div>
          </div>
          
          <div style={{ background: 'var(--light-bg)', padding: '1rem', borderRadius: '8px', margin: '1rem 0' }}>
            <strong>Capacity:</strong> {event.registered}/{event.capacity} registered
            <div style={{ background: 'white', height: '10px', borderRadius: '5px', marginTop: '0.5rem', overflow: 'hidden' }}>
              <div style={{ 
                background: 'var(--primary-color)', 
                height: '100%', 
                width: `${(event.registered/event.capacity)*100}%` 
              }}></div>
            </div>
          </div>
          
          {event.tags && event.tags.length > 0 && (
            <div style={{ margin: '1rem 0' }}>
              <strong>Tags:</strong>
              {event.tags.map((tag, index) => (
                <span 
                  key={index} 
                  style={{ 
                    display: 'inline-block', 
                    background: 'var(--light-bg)', 
                    padding: '0.3rem 0.8rem', 
                    borderRadius: '20px', 
                    margin: '0.2rem', 
                    fontSize: '0.85rem' 
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {currentUser ? (
              <>
                {isRegistered ? (
                  <>
                    <button className="btn btn-outline" onClick={() => onCancelRSVP(event.id)}>
                      <i className="fas fa-times"></i> Cancel RSVP
                    </button>
                    <button className="btn btn-primary" onClick={() => onViewDetails(event.id)}>
                      <i className="fas fa-info-circle"></i> View Details
                    </button>
                  </>
                ) : (
                  <button 
                    className="btn btn-primary" 
                    onClick={() => onRegister(event.id)}
                    disabled={isFull}
                  >
                    <i className="fas fa-check"></i> {isFull ? 'Event Full' : 'Register Now'}
                  </button>
                )}
              </>
            ) : (
              <button className="btn btn-primary" onClick={() => navigate('/login')}>
                <i className="fas fa-sign-in-alt"></i> Login to Register
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventModal;