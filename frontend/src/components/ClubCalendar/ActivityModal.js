// src/components/ClubCalendar/ActivityModal.jsx
import React from 'react';

const ActivityModal = ({ 
  activity, 
  isOpen, 
  onClose, 
  onJoin, 
  onLeave,
  isUserJoined,
  isActivityFull,
  user,
  formatDate,
  formatTime,
  getClubColor,
  getActivityTypeIcon,
  getRecurringText
}) => {
  if (!isOpen || !activity) return null;

  const clubColor = getClubColor(activity.club);
  const typeIcon = getActivityTypeIcon(activity.type);
  const participationPercentage = (activity.participants / activity.maxParticipants) * 100;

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

        {/* Activity header with color */}
        <div style={{
          height: '8px',
          background: `linear-gradient(90deg, ${clubColor}, ${clubColor}80)`,
          borderRadius: '12px 12px 0 0'
        }}></div>

        {/* Activity content */}
        <div style={{ padding: '2rem' }}>
          {/* Activity type badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            <div style={{
              width: '3rem',
              height: '3rem',
              background: clubColor,
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '1.5rem'
            }}>
              <i className={typeIcon}></i>
            </div>
            <div>
              <span style={{
                display: 'inline-block',
                background: `${clubColor}20`,
                color: clubColor,
                padding: '0.25rem 0.75rem',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: '600'
              }}>
                {getRecurringText(activity.recurring)} • {activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}
              </span>
            </div>
          </div>

          <h2 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
            {activity.title}
          </h2>

          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            marginBottom: '1.5rem'
          }}>
            <i className="fas fa-users" style={{ color: clubColor }}></i>
            <span style={{ 
              color: clubColor, 
              fontWeight: '600',
              fontSize: '1.1rem'
            }}>
              {activity.club}
            </span>
          </div>

          <p style={{ 
            color: 'var(--text-secondary)', 
            marginBottom: '1.5rem',
            lineHeight: '1.6'
          }}>
            {activity.description}
          </p>

          {/* Activity details grid */}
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
              <span style={{ color: 'var(--text-secondary)' }}>{formatDate(activity.date)}</span>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                <i className="fas fa-clock" style={{ marginRight: '0.5rem' }}></i>
                Time:
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>
                {formatTime(activity.time)}
                {activity.endTime && ` - ${formatTime(activity.endTime)}`}
              </span>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                <i className="fas fa-map-marker-alt" style={{ marginRight: '0.5rem' }}></i>
                Venue:
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>{activity.venue}</span>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                <i className="fas fa-redo" style={{ marginRight: '0.5rem' }}></i>
                Frequency:
              </strong>
              <span style={{ color: 'var(--text-secondary)' }}>
                {getRecurringText(activity.recurring)}
              </span>
            </div>
          </div>

          {/* Participation bar */}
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
              <strong style={{ color: 'var(--text-primary)' }}>Participation:</strong>
              <span style={{ color: 'var(--text-secondary)' }}>
                {activity.participants}/{activity.maxParticipants} spots filled
              </span>
            </div>
            <div style={{ 
              background: 'white', 
              height: '10px', 
              borderRadius: '5px', 
              overflow: 'hidden' 
            }}>
              <div style={{ 
                background: participationPercentage >= 100 ? 'var(--danger-color)' : clubColor, 
                height: '100%', 
                width: `${Math.min(participationPercentage, 100)}%` 
              }}></div>
            </div>
            <div style={{ 
              marginTop: '0.5rem', 
              fontSize: '0.9rem', 
              color: participationPercentage >= 100 ? 'var(--danger-color)' : 
                     participationPercentage >= 80 ? 'var(--warning-color)' : 'var(--success-color)',
              fontWeight: '600'
            }}>
              {participationPercentage >= 100 ? 'Full' : 
               participationPercentage >= 80 ? 'Almost Full' : 'Available Spots'}
            </div>
          </div>

          {/* Tags */}
          {activity.tags && activity.tags.length > 0 && (
            <div style={{ margin: '1.5rem 0' }}>
              <strong style={{ 
                color: 'var(--text-primary)', 
                display: 'block', 
                marginBottom: '0.5rem' 
              }}>
                Tags:
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {activity.tags.map(tag => (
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
                {isUserJoined ? (
                  <button
                    className="btn btn-outline"
                    onClick={() => onLeave(activity.id)}
                  >
                    <i className="fas fa-times" style={{ marginRight: '0.5rem' }}></i>
                    Leave Activity
                  </button>
                ) : (
                  <button
                    className="btn btn-primary"
                    onClick={() => onJoin(activity.id)}
                    disabled={isActivityFull}
                    style={{ 
                      background: clubColor,
                      opacity: isActivityFull ? 0.6 : 1,
                      cursor: isActivityFull ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <i className="fas fa-check" style={{ marginRight: '0.5rem' }}></i>
                    {isActivityFull ? 'Activity Full' : 'Join Activity'}
                  </button>
                )}
              </>
            ) : (
              <button
                className="btn btn-primary"
                onClick={() => window.location.href = '/login'}
                style={{ background: clubColor }}
              >
                <i className="fas fa-sign-in-alt" style={{ marginRight: '0.5rem' }}></i>
                Login to Join
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityModal;