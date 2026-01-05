// src/components/Notification/Notification.js
import React, { useState, useEffect } from 'react';

function Notification({ message, type, duration = 3000, onClose }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onClose) onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return 'fas fa-check-circle';
      case 'error': return 'fas fa-exclamation-circle';
      case 'warning': return 'fas fa-exclamation-triangle';
      case 'info': return 'fas fa-info-circle';
      default: return 'fas fa-info-circle';
    }
  };

  return (
    <div className={`notification notification-${type}`}>
      <div className="notification-icon">
        <i className={getIcon()}></i>
      </div>
      <div className="notification-content">
        <p>{message}</p>
      </div>
      <button 
        className="notification-close" 
        onClick={() => {
          setIsVisible(false);
          if (onClose) onClose();
        }}
      >
        <i className="fas fa-times"></i>
      </button>
    </div>
  );
}

// Notification Provider Component
export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const showNotification = (message, type = 'info', duration = 3000) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type, duration }]);
    
    // Auto remove after duration
    setTimeout(() => {
      setNotifications(prev => prev.filter(notif => notif.id !== id));
    }, duration);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  return (
    <>
      {children}
      <div className="notification-container">
        {notifications.map(notif => (
          <Notification
            key={notif.id}
            message={notif.message}
            type={notif.type}
            duration={notif.duration}
            onClose={() => removeNotification(notif.id)}
          />
        ))}
      </div>
    </>
  );
}

// Hook to use notifications
export const useNotification = () => {
  const [notification, setNotification] = useState(null);

  const show = (message, type = 'info', duration = 3000) => {
    setNotification({ message, type, duration });
  };

  const hide = () => {
    setNotification(null);
  };

  return { show, hide, notification };
};

export default Notification;