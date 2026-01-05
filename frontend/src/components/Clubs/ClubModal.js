// src/components/Clubs/ClubModal.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const ClubModal = ({ club, isOpen, onClose, currentUser, onJoinClub, onLeaveClub, onViewClubEvents }) => {
  const navigate = useNavigate();
  
  if (!isOpen || !club) return null;

  const isMember = currentUser && currentUser.myClubs && currentUser.myClubs.includes(club.id);

  return (
    <div className="modal show" style={{ display: 'block' }}>
      <div className="modal-content modal-large">
        <span className="close" onClick={onClose}>&times;</span>
        <div className="club-detail">
          <div className="club-logo" style={{ width: '80px', height: '80px', fontSize: '2.5rem', margin: '0 auto 1rem' }}>
            {club.logo?.includes('<i') ? (
              <div dangerouslySetInnerHTML={{ __html: club.logo }} />
            ) : (
              <img src={club.logo || '/default-club-logo.png'} alt={club.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            )}
          </div>
          <h2 style={{ textAlign: 'center', fontSize: '1.4rem' }}>{club.name}</h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.95rem' }}>
            {club.description}
          </p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', margin: '1rem 0', textAlign: 'center' }}>
            <div style={{ background: 'var(--light-bg)', padding: '0.75rem', borderRadius: '8px' }}>
              <strong style={{ fontSize: '1.6rem', color: 'var(--primary-color)' }}>{club.members}</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Members</p>
            </div>
            <div style={{ background: 'var(--light-bg)', padding: '0.75rem', borderRadius: '8px' }}>
              <strong style={{ fontSize: '1.6rem', color: 'var(--primary-color)' }}>{club.events || 0}</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Events</p>
            </div>
            <div style={{ background: 'var(--light-bg)', padding: '0.75rem', borderRadius: '8px' }}>
              <strong style={{ fontSize: '1rem', color: 'var(--primary-color)' }}>{club.founded || '2024'}</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Founded</p>
            </div>
          </div>
          
          <div style={{ margin: '1rem 0' }}>
            <h3 style={{ fontSize: '1.05rem' }}><i className="fas fa-bullseye"></i> Mission</h3>
            <p style={{ fontSize: '0.95rem' }}>{club.mission || 'No mission statement available.'}</p>
          </div>
          
          <div style={{ margin: '1rem 0' }}>
            <h3 style={{ fontSize: '1.05rem' }}><i className="fas fa-info-circle"></i> Details</h3>
            <div style={{ display: 'grid', gap: '0.35rem', fontSize: '0.95rem' }}>
              <div><strong>Category:</strong> {club.category}</div>
              <div><strong>Faculty:</strong> {club.faculty}</div>
              <div><strong>Contact:</strong> {club.contact || 'N/A'}</div>
            </div>
          </div>
          
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {currentUser ? (
              <>
                {isMember ? (
                  <>
                    <button className="btn btn-outline" onClick={() => onLeaveClub(club.id)}>
                      <i className="fas fa-sign-out-alt"></i> Leave Club
                    </button>
                    <button className="btn btn-primary" onClick={() => onViewClubEvents(club.id)}>
                      <i className="fas fa-calendar"></i> View Events
                    </button>
                  </>
                ) : (
                  <button className="btn btn-primary" onClick={() => onJoinClub(club.id)}>
                    <i className="fas fa-user-plus"></i> Join Club
                  </button>
                )}
              </>
            ) : (
              <button className="btn btn-primary" onClick={() => navigate('/login')}>
                <i className="fas fa-sign-in-alt"></i> Login to Join
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClubModal;