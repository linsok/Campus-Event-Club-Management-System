import React from 'react';

function ClubCard({ club, onClick, currentUser }) {
    const isMember = currentUser?.myClubs?.includes(club.id);
    
    return (
        <div className="club-card" onClick={onClick}>
            <div className="club-logo">
                {club.logo ? (
                    <i className={club.logo}></i>
                ) : (
                    <i className="fas fa-users"></i>
                )}
            </div>
            <h3 className="club-name">{club.name}</h3>
            <p className="club-description">{club.description}</p>
            <div className="club-stats">
                <div className="club-stat">
                    <strong>{club.members || 0}</strong>
                    <span>Members</span>
                </div>
                <div className="club-stat">
                    <strong>{club.events || 0}</strong>
                    <span>Events</span>
                </div>
            </div>
            {isMember && (
                <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: 'var(--primary-color)',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                }}>
                    <i className="fas fa-check-circle"></i> Member
                </div>
            )}
        </div>
    );
}

export default ClubCard;