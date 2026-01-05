// src/components/Navbar/ProfileModal.js
import React from 'react';
import { useNavigate } from 'react-router-dom';

function ProfileModal({ user, onClose, onLogout }) {
  const navigate = useNavigate();

  const handleAction = (action) => {
    switch (action) {
      case 'profile':
        navigate('/profile');
        break;
      case 'settings':
        navigate('/settings');
        break;
      case 'proposals':
        navigate('/proposals');
        break;
      case 'logout':
        onLogout();
        break;
      default:
        break;
    }
    onClose();
  };

  return (
    <div className="profile-modal-backdrop" onClick={onClose}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-header">
          <h3><i className="fas fa-user-circle"></i> Profile</h3>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="profile-modal-body">
          <div className="profile-summary">
            <img 
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                `${user.firstName} ${user.lastName || ''}`
              )}&background=667eea&color=fff`}
              className="profile-avatar"
              alt="Profile"
            />
            <div>
              <div className="profile-name">{user.firstName} {user.lastName || ''}</div>
              <div className="profile-role">
                {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'User'}
              </div>
            </div>
          </div>
          <ul className="profile-actions">
            <li>
              <button 
                className="modal-link" 
                onClick={() => handleAction('profile')}
              >
                View Profile
              </button>
            </li>
            <li>
              <button 
                className="modal-link" 
                onClick={() => handleAction('settings')}
              >
                Settings
              </button>
            </li>
            {user.role === 'organizer' && (
              <li>
                <button 
                  className="modal-link" 
                  onClick={() => handleAction('proposals')}
                >
                  My Proposals
                </button>
              </li>
            )}
            <li>
              <button 
                className="modal-link danger" 
                onClick={() => handleAction('logout')}
              >
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ProfileModal;