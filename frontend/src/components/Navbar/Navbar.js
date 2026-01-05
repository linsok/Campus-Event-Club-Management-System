// src/components/Navbar/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
// Remove notificationService import if it's causing issues
// import { notificationService } from '../../data/notificationService';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  // Load notification count (optional - comment out if not working)
  useEffect(() => {
    // const count = notificationService.getUnreadCount();
    // setUnreadCount(count);
    // For now, set a dummy count
    setUnreadCount(3);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-brand">
          <img src="/img/logo1.png" alt="CluboraX Logo" className="nav-logo" />
          <span>CluboraX</span>
        </div>
        <ul className="nav-menu">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/events">Events</Link></li>
          <li><Link to="/clubs">Clubs</Link></li>
          {user && <li><Link to="/dashboard">Dashboard</Link></li>}
        </ul>
        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/notifications" className="notification-icon">
                <i className="fas fa-bell" style={{ fontSize: '1.3rem' }}></i>
                {unreadCount > 0 && (
                  <span 
                    className="notification-dot"
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--danger-color)',
                      border: '2px solid white'
                    }}
                  />
                )}
              </Link>
              <Link to="/profile" className="btn btn-outline">
                <i className="fas fa-user"></i> Profile
              </Link>
              <button className="btn btn-outline" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">
                <i className="fas fa-sign-in-alt"></i> Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                <i className="fas fa-user-plus"></i> Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;