// src/utils/helpers.js

// LocalStorage helper functions
export const getFromLocalStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return null;
  }
};

export const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

export const removeFromLocalStorage = (key) => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('Error removing from localStorage:', error);
    return false;
  }
};

// User management
export const getCurrentUser = () => {
  return getFromLocalStorage('currentUser');
};

export const setCurrentUser = (user) => {
  saveToLocalStorage('currentUser', user);
};

export const logoutUser = () => {
  removeFromLocalStorage('currentUser');
  removeFromLocalStorage('isLoggedIn');
};

export const isLoggedIn = () => {
  const user = getCurrentUser();
  const loginFlag = localStorage.getItem('isLoggedIn');
  return !!(user && loginFlag === 'true');
};

// Date and time formatting
export const formatDate = (dateString) => {
  if (!dateString) return 'Date not set';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString;
  }
};

export const formatTime = (timeString) => {
  if (!timeString) return 'Time not set';
  
  // If time is in HH:MM format, format it nicely
  if (timeString.includes(':')) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  }
  
  return timeString;
};

// Event status helpers
export const getEventStatus = (event) => {
  if (!event || typeof event.registered !== 'number' || typeof event.capacity !== 'number') {
    return 'unknown';
  }
  
  if (event.registered >= event.capacity) return 'soldout';
  if (event.registered >= event.capacity * 0.8) return 'filling';
  return 'available';
};

export const getStatusColor = (status) => {
  switch(status) {
    case 'available': return 'available';
    case 'filling': return 'filling';
    case 'soldout': return 'soldout';
    default: return '';
  }
};

export const getStatusText = (status) => {
  switch(status) {
    case 'available': return 'Available';
    case 'filling': return 'Filling Fast';
    case 'soldout': return 'Sold Out';
    default: return 'Unknown';
  }
};

// Event price helpers
export const getPriceClass = (ticketType) => {
  switch(ticketType) {
    case 'free': return 'free';
    case 'paid': return 'paid';
    case 'donation': return 'donation';
    case 'sponsored': return 'sponsored';
    default: return 'free';
  }
};

export const getPriceDisplay = (event) => {
  if (!event || !event.ticketType) return 'FREE';
  
  switch(event.ticketType) {
    case 'free': return 'FREE';
    case 'paid': return `$${event.ticketPrice || '0'}`;
    case 'donation': return 'DONATE';
    case 'sponsored': return 'SPONSORED';
    default: return 'FREE';
  }
};

// src/utils/helpers.js
export const toast = (message, type = 'success') => {
  // Create toast element
  const toastEl = document.createElement('div');
  toastEl.className = `notification notification-${type}`;
  toastEl.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    color: #fff;
    z-index: 9999;
    background: ${type === 'success' ? '#48bb78' : '#f56565'};
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    animation: slideIn 0.3s ease;
  `;
  
  // Add animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
  
  toastEl.textContent = message;
  document.body.appendChild(toastEl);
  
  // Remove after 2.5 seconds
  setTimeout(() => {
    toastEl.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      if (toastEl.parentNode) {
        toastEl.parentNode.removeChild(toastEl);
      }
    }, 300);
  }, 2500);
};


// Add to src/utils/helpers.js
export const formatDateForChat = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  
  return date.toLocaleDateString();
};

export const formatTimeForChat = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};