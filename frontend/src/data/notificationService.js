// src/data/notificationService.js
class NotificationService {
  constructor() {
    this.STORAGE_KEY = 'notifications';
  }

  getNotifications() {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    
    return this.getDefaultNotifications();
  }

  getDefaultNotifications() {
    return [
      { 
        id: Date.now(), 
        title: 'Welcome!', 
        body: 'Thanks for joining Campus Events.', 
        time: new Date().toISOString(), 
        read: false,
        type: 'system'
      },
      { 
        id: Date.now() + 1, 
        title: 'Event Reminder', 
        body: 'Tech Innovation Summit starts tomorrow.', 
        time: new Date().toISOString(), 
        read: false,
        type: 'event'
      },
      { 
        id: Date.now() + 2, 
        title: 'RSVP Confirmed', 
        body: 'Your RSVP for Music Fest is confirmed.', 
        time: new Date().toISOString(), 
        read: true,
        type: 'rsvp'
      }
    ];
  }

  saveNotifications(notifications) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(notifications));
  }

  addNotification(notification) {
    const notifs = this.getNotifications();
    notifs.unshift({
      id: Date.now(),
      time: new Date().toISOString(),
      read: false,
      ...notification
    });
    this.saveNotifications(notifs);
    return notifs;
  }

  markAsRead(id) {
    const notifs = this.getNotifications();
    const updated = notifs.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    );
    this.saveNotifications(updated);
    return updated;
  }

  markAllAsRead() {
    const notifs = this.getNotifications();
    const updated = notifs.map(notif => ({ ...notif, read: true }));
    this.saveNotifications(updated);
    return updated;
  }

  deleteNotification(id) {
    const notifs = this.getNotifications();
    const updated = notifs.filter(notif => notif.id !== id);
    this.saveNotifications(updated);
    return updated;
  }

  clearAll() {
    this.saveNotifications([]);
    return [];
  }

  getUnreadCount() {
    const notifs = this.getNotifications();
    return notifs.filter(n => !n.read).length;
  }

  // For real-time updates (e.g., WebSocket)
  subscribe(callback) {
    this.subscribers = this.subscribers || [];
    this.subscribers.push(callback);
    
    // Return unsubscribe function
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  notifySubscribers() {
    if (this.subscribers) {
      this.subscribers.forEach(callback => callback(this.getNotifications()));
    }
  }
}

export const notificationService = new NotificationService();