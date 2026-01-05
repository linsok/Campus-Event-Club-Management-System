// src/hooks/useNotifications.js
import { useState, useEffect } from 'react';
import { notificationService } from '../data/notificationService';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Load initial notifications
    const loadNotifications = () => {
      const notifs = notificationService.getNotifications();
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.read).length);
    };

    loadNotifications();

    // Subscribe to changes
    const unsubscribe = notificationService.subscribe((notifs) => {
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.read).length);
    });

    return unsubscribe;
  }, []);

  const addNotification = (notification) => {
    const updated = notificationService.addNotification(notification);
    setNotifications(updated);
    notificationService.notifySubscribers();
    return updated;
  };

  const markAsRead = (id) => {
    const updated = notificationService.markAsRead(id);
    setNotifications(updated);
    notificationService.notifySubscribers();
    return updated;
  };

  const markAllAsRead = () => {
    const updated = notificationService.markAllAsRead();
    setNotifications(updated);
    notificationService.notifySubscribers();
    return updated;
  };

  const deleteNotification = (id) => {
    const updated = notificationService.deleteNotification(id);
    setNotifications(updated);
    notificationService.notifySubscribers();
    return updated;
  };

  const clearAll = () => {
    const updated = notificationService.clearAll();
    setNotifications(updated);
    notificationService.notifySubscribers();
    return updated;
  };

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll
  };
};