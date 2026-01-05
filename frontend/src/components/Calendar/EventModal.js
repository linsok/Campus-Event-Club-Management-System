// src/components/Calendar/EventModal.jsx
import React from 'react';

const EventModal = ({ 
  event, 
  isOpen, 
  onClose, 
  onRegister, 
  onCancelRSVP, 
  onDownloadTicket,
  isUserRegistered,
  isEventFull,
  user,
  formatDate,
  formatTime,
  getEventStatus
}) => {
  if (!isOpen || !event) return null;

  const status = getEventStatus(event);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 9998,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '800px',
        maxHeight: '90vh',
        overflowY: 'auto',
        position: 'relative'
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'rgba(0,0,0,0.1)',
            border: 'none',
            width: '2.5rem',
            height: '2.5rem',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-primary)',
            zIndex: 1
          }}
        >
          <i className="fas fa-times"></i>
        </button>

        {/* Event content */}
        <div style={{ padding: '2rem' }}>
          <img 
            src={event.image} 
            alt={event.title}
            style={{
              width: '100%',
              height: '300px',
              objectFit: 'cover',
              borderRadius: '12px',
              marginBottom: '1.5rem'
            }}
          />

          <span style={{
            display: 'inline-block',
            background: status.color + '20',
            color: status.color,
            padding: '0.25rem 0.75rem',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: '600',
            marginBottom: '1rem'
          }}>
            {event.category}
          </span>

          <h2 style={{ margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
            {event.title}
          </h2>

          <p style={{ 
            color: 'var(--text-secondary)', 
            marginBottom: '1.5rem',
            lineHeight: '1.6'
          }}>
            {event.description}
          </p>

          {/* Event details grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            margin: '1.5rem 0',
            padding: '1.5rem',
            background: 'var(--light-bg)',
            borderRadius: '8px'
          }}>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                <i className="fas fa-calendar" style={{ marginRight: '0.5rem' }}></i>
                Date:
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>{formatDate(event.date)}</span>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                <i className="fas fa-clock" style={{ marginRight: '0.5rem' }}></i>
                Time:
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>
                {formatTime(event.time)}
                {event.endTime && ` - ${formatTime(event.endTime)}`}
              </span>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                <i className="fas fa-map-marker-alt" style={{ marginRight: '0.5rem' }}></i>
                Venue:
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>{event.venue}</span>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                <i className="fas fa-users" style={{ marginRight: '0.5rem' }}></i>
                Organized by:
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>{event.club}</span>
            </div>
          </div>

          {/* Capacity bar */}
          <div style={{ 
            background: 'var(--light-bg)', 
            padding: '1rem', 
            borderRadius: '8px', 
            marginBottom: '1.5rem' 
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '0.5rem' 
            }}>
              <strong style={{ color: 'var(--text-primary)' }}>Capacity:</strong>
              <span style={{ color: 'var(--text-secondary)' }}>
                {event.registered}/{event.capacity} registered
              </span>
            </div>
            <div style={{ 
              background: 'white', 
              height: '10px', 
              borderRadius: '5px', 
              overflow: 'hidden' 
            }}>
              <div style={{ 
                background: status.color, 
                height: '100%', 
                width: `${(event.registered/event.capacity)*100}%` 
              }}></div>
            </div>
            <div style={{ 
              marginTop: '0.5rem', 
              fontSize: '0.9rem', 
              color: status.color,
              fontWeight: '600'
            }}>
              {status.status}
            </div>
          </div>

          {/* Tags */}
          {event.tags && event.tags.length > 0 && (
            <div style={{ margin: '1.5rem 0' }}>
              <strong style={{ 
                color: 'var(--text-primary)', 
                display: 'block', 
                marginBottom: '0.5rem' 
              }}>
                Tags:
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {event.tags.map(tag => (
                  <span 
                    key={tag}
                    style={{
                      display: 'inline-block',
                      background: 'var(--light-bg)',
                      padding: '0.3rem 0.8rem',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)'
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginTop: '2rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border-color)'
          }}>
            {user ? (
              <>
                {isUserRegistered ? (
                  <>
                    <button
                      className="btn btn-outline"
                      onClick={() => onCancelRSVP(event.id)}
                    >
                      <i className="fas fa-times" style={{ marginRight: '0.5rem' }}></i>
                      Cancel RSVP
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => onDownloadTicket(event.id)}
                    >
                      <i className="fas fa-ticket-alt" style={{ marginRight: '0.5rem' }}></i>
                      Download Ticket
                    </button>
                  </>
                ) : (
                  <button
                    className="btn btn-primary"
                    onClick={() => onRegister(event.id)}
                    disabled={isEventFull}
                    style={{ 
                      opacity: isEventFull ? 0.6 : 1,
                      cursor: isEventFull ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <i className="fas fa-check" style={{ marginRight: '0.5rem' }}></i>
                    {isEventFull ? 'Event Full' : 'Register Now'}
                  </button>
                )}
              </>
            ) : (
              <button
                className="btn btn-primary"
                onClick={() => window.location.href = '/login'}
              >
                <i className="fas fa-sign-in-alt" style={{ marginRight: '0.5rem' }}></i>
                Login to Register
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventModal;