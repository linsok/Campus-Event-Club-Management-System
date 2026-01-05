import api from './api';

export const notificationService = {
  // Get notifications
  getNotifications: async () => {
    try {
      const response = await api.get('/notifications/');
      return response.data;
    } catch (error) {
      console.error('Error getting notifications:', error);
      return [];
    }
  },
  
  // Get unread count
  getUnreadCount: async () => {
    try {
      const response = await api.get('/notifications/unread-count/');
      return response.data.count;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  },
  
  // Mark all as read
  markAllAsRead: async () => {
    try {
      await api.post('/notifications/mark-all-read/');
      return { success: true };
    } catch (error) {
      console.error('Error marking as read:', error);
      return { success: false };
    }
  },
  
  // Get notification settings
  getNotificationSettings: async () => {
    try {
      const response = await api.get('/notifications/settings/');
      return response.data;
    } catch (error) {
      console.error('Error getting settings:', error);
      return null;
    }
  },
  
  // Update notification settings
  updateNotificationSettings: async (settings) => {
    try {
      const response = await api.patch('/notifications/settings/', settings);
      return { success: true, settings: response.data };
    } catch (error) {
      console.error('Error updating settings:', error);
      return { success: false };
    }
  }
};

export default notificationService;