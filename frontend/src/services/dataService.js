export const dataService = {
  getEvents: async () => {
    try {
      const events = JSON.parse(localStorage.getItem('events')) || [];
      return events;
    } catch (error) {
      console.error('Error getting events:', error);
      return [];
    }
  },

  getClubs: async () => {
    try {
      const clubs = JSON.parse(localStorage.getItem('clubs')) || [];
      return clubs;
    } catch (error) {
      console.error('Error getting clubs:', error);
      return [];
    }
  },

  // Local storage helpers (for clubService compatibility)
  getFromLocalStorage: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  },

  saveToLocalStorage: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  },

  // Format date utility
  formatDate: (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  },

  // Format time utility
  formatTime: (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  },

  // Get event status
  getEventStatus: (event) => {
    const now = new Date();
    const eventDate = new Date(event.date);
    
    if (event.registered >= event.capacity) return 'full';
    if (eventDate < now) return 'past';
    if (event.registered / event.capacity >= 0.8) return 'almost_full';
    return 'upcoming';
  },

  // Get status color
  getStatusColor: (status) => {
    switch (status) {
      case 'full': return 'status-full';
      case 'past': return 'status-past';
      case 'almost_full': return 'status-almost-full';
      default: return 'status-upcoming';
    }
  },

  // Get status text
  getStatusText: (status) => {
    switch (status) {
      case 'full': return 'Full';
      case 'past': return 'Completed';
      case 'almost_full': return 'Almost Full';
      default: return 'Upcoming';
    }
  }

  
};