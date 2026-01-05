// src/components/Admin/AdminLayout.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import ChatbotWidget from '../Chatbot/ChatbotWidget';

const AdminLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Check if user is admin
  React.useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [navigate]);

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className="dashboard-body no-sidebar">
      <Navbar />
      
      <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
        {/* Admin Navigation */}
        <div className="top-bar" style={{ background: 'white', padding: '1rem 2rem', borderBottom: '1px solid var(--border-color)' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <Link to="/admin" className={`nav-item ${isActive('/admin')}`} style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: isActive('/admin') ? '600' : '400' }}>
                <i className="fas fa-tachometer-alt"></i> Dashboard
              </Link>
              <Link to="/admin/events" className={`nav-item ${isActive('/admin/events')}`} style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: isActive('/admin/events') ? '600' : '400' }}>
                <i className="fas fa-calendar-alt"></i> Events
              </Link>
              <Link to="/admin/clubs" className={`nav-item ${isActive('/admin/clubs')}`} style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: isActive('/admin/clubs') ? '600' : '400' }}>
                <i className="fas fa-users"></i> Clubs
              </Link>
              <Link to="/admin/users" className={`nav-item ${isActive('/admin/users')}`} style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: isActive('/admin/users') ? '600' : '400' }}>
                <i className="fas fa-user-friends"></i> Users
              </Link>
              <Link to="/admin/tickets" className={`nav-item ${isActive('/admin/tickets')}`} style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: isActive('/admin/tickets') ? '600' : '400' }}>
                <i className="fas fa-ticket-alt"></i> Tickets
              </Link>
            </div>
            <div className="top-bar-actions">
              <button className="btn btn-outline" onClick={() => {
                localStorage.removeItem('currentUser');
                navigate('/login');
              }}>
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          </div>
        </div>

        {/* Admin Content */}
        {children}
      </div>

      <ChatbotWidget />
    </div>
  );
};

export default AdminLayout;