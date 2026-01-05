// src/pages/Notifications.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../hooks/useAuth';
import '../styles/style.css';

const Notifications = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useState([]);

  // Load notifications on mount
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadNotifications();
  }, [user, navigate]);

  // Get notifications from localStorage
  const getNotificationsFromStorage = () => {
    const stored = localStorage.getItem('notifications');
    if (stored) {
      return JSON.parse(stored);
    }
    
    // Seed with sample notifications if empty
    const sampleNotifications = [
      { 
        id: Date.now(), 
        title: 'Welcome!', 
        body: 'Thanks for joining Campus Events.', 
        time: new Date().toISOString(), 
        read: false 
      },
      { 
        id: Date.now() + 1, 
        title: 'Event Reminder', 
        body: 'Tech Innovation Summit starts tomorrow.', 
        time: new Date().toISOString(), 
        read: false 
      },
      { 
        id: Date.now() + 2, 
        title: 'RSVP Confirmed', 
        body: 'Your RSVP for Music Fest is confirmed.', 
        time: new Date().toISOString(), 
        read: true 
      }
    ];
    
    localStorage.setItem('notifications', JSON.stringify(sampleNotifications));
    return sampleNotifications;
  };

  const loadNotifications = () => {
    const notifs = getNotificationsFromStorage();
    setNotifications(notifs);
  };

  const saveNotifications = (notifs) => {
    localStorage.setItem('notifications', JSON.stringify(notifs));
    setNotifications(notifs);
  };

  const getIconForNotification = (notification) => {
    const title = notification.title.toLowerCase();
    if (title.includes('rsvp')) return 'fa-ticket-alt';
    if (title.includes('reminder')) return 'fa-bell';
    if (title.includes('welcome')) return 'fa-graduation-cap';
    return 'fa-info-circle';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleMarkRead = (id) => {
    const updatedNotifications = notifications.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    );
    saveNotifications(updatedNotifications);
  };

  const handleMarkAllRead = () => {
    const updatedNotifications = notifications.map(notif => ({
      ...notif,
      read: true
    }));
    saveNotifications(updatedNotifications);
  };

  const handleDeleteNotification = (id) => {
    const updatedNotifications = notifications.filter(notif => notif.id !== id);
    saveNotifications(updatedNotifications);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all notifications?')) {
      saveNotifications([]);
    }
  };

  const renderNotifications = () => {
    if (notifications.length === 0) {
      return (
        <div className="empty-state">
          <i className="fas fa-bell-slash" style={{ fontSize: '3rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}></i>
          <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No notifications yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            When you get notifications, they'll appear here
          </p>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.reload()}
          >
            <i className="fas fa-sync-alt"></i> Refresh
          </button>
        </div>
      );
    }

    // Sort by time (newest first)
    const sortedNotifications = [...notifications].sort(
      (a, b) => new Date(b.time) - new Date(a.time)
    );

    return sortedNotifications.map(notification => (
      <div 
        key={notification.id} 
        className={`notification-item ${notification.read ? 'read' : 'unread'}`}
        style={{
          display: 'flex',
          gap: '1rem',
          alignItems: 'flex-start',
          background: 'white',
          border: `1px solid ${notification.read ? 'var(--border-color)' : 'var(--primary-color-light)'}`,
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '0.75rem',
          position: 'relative'
        }}
      >
        {/* Unread indicator dot */}
        {!notification.read && (
          <div 
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-color)'
            }}
          />
        )}

        {/* Icon */}
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          background: notification.read ? 'var(--light-bg)' : 'var(--primary-color-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: notification.read ? 'var(--primary-color)' : 'var(--primary-color)',
          flexShrink: 0
        }}>
          <i className={`fas ${getIconForNotification(notification)}`}></i>
        </div>

        {/* Content */}
        <div style={{ flex: 1 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '0.25rem'
          }}>
            <h4 style={{ 
              margin: 0, 
              color: notification.read ? 'var(--text-primary)' : 'var(--text-primary)',
              fontWeight: notification.read ? '500' : '600'
            }}>
              {notification.title}
            </h4>
            <small style={{ 
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              flexShrink: 0,
              marginLeft: '0.5rem'
            }}>
              {formatDate(notification.time)}
            </small>
          </div>
          <p style={{ 
            margin: 0, 
            color: notification.read ? 'var(--text-secondary)' : 'var(--text-primary)',
            lineHeight: '1.5'
          }}>
            {notification.body}
          </p>
        </div>

        {/* Actions */}
        <div style={{ 
          display: 'flex', 
          gap: '0.5rem', 
          flexShrink: 0,
          alignItems: 'flex-start'
        }}>
          {!notification.read && (
            <button 
              className="btn btn-sm btn-outline"
              onClick={() => handleMarkRead(notification.id)}
              style={{ whiteSpace: 'nowrap' }}
            >
              Mark read
            </button>
          )}
          <button 
            className="btn btn-sm btn-outline"
            onClick={() => handleDeleteNotification(notification.id)}
            title="Delete notification"
            style={{ 
              padding: '0.375rem 0.5rem',
              minWidth: 'auto'
            }}
          >
            <i className="fas fa-trash"></i>
          </button>
        </div>
      </div>
    ));
  };

  return (
    <Layout>
      <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
        <section style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
          <div className="container">
            {/* Page Header */}
            <div className="page-header" style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '2rem'
            }}>
              <h1 style={{ margin: 0 }}>
                <i className="fas fa-bell" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }}></i>
                Notifications
                {notifications.length > 0 && (
                  <span style={{
                    marginLeft: '0.75rem',
                    fontSize: '0.875rem',
                    fontWeight: 'normal',
                    color: 'var(--text-secondary)'
                  }}>
                    ({notifications.filter(n => !n.read).length} unread)
                  </span>
                )}
              </h1>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                {notifications.length > 0 && notifications.some(n => !n.read) && (
                  <button 
                    className="btn btn-outline" 
                    id="markAllReadBtn"
                    onClick={handleMarkAllRead}
                  >
                    <i className="fas fa-check-double"></i> Mark all as read
                  </button>
                )}
                {notifications.length > 0 && (
                  <button 
                    className="btn btn-outline" 
                    id="clearAllBtn"
                    onClick={handleClearAll}
                  >
                    <i className="fas fa-trash"></i> Clear all
                  </button>
                )}
              </div>
            </div>

            {/* Notifications List */}
            <div id="notificationsList" className="notifications-list">
              {renderNotifications()}
            </div>

            {/* Bulk Actions - Bottom */}
            {notifications.length > 0 && (
              <div style={{
                marginTop: '2rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {notifications.length} total • {notifications.filter(n => !n.read).length} unread
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button 
                    className="btn btn-sm btn-outline"
                    onClick={() => {
                      const unreadOnly = notifications.filter(n => !n.read);
                      saveNotifications(unreadOnly);
                    }}
                  >
                    <i className="fas fa-eye-slash"></i> Clear read only
                  </button>
                  <button 
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      // Add sample notification for testing
                      const newNotification = {
                        id: Date.now(),
                        title: 'New Notification',
                        body: 'This is a sample notification added for testing.',
                        time: new Date().toISOString(),
                        read: false
                      };
                      saveNotifications([newNotification, ...notifications]);
                    }}
                  >
                    <i className="fas fa-plus"></i> Add sample
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Notifications;