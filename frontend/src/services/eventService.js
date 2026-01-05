import api from './api';

export const eventService = {
  // Get all events
  getEvents: async (params = {}) => {
    try {
      const response = await api.get('/events/', { params });
      return response.data;
    } catch (error) {
      console.error('Error getting events:', error);
      return [];
    }
  },
  
  // Get single event
  getEventById: async (id) => {
    try {
      const response = await api.get(`/events/${id}/`);
      return response.data;
    } catch (error) {
      console.error('Error getting event:', error);
      return null;
    }
  },
  
  // Create event
  createEvent: async (eventData) => {
    try {
      const response = await api.post('/events/', eventData);
      return { success: true, event: response.data };
    } catch (error) {
      console.error('Error creating event:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Event creation failed' 
      };
    }
  },
  
  // Update event
  updateEvent: async (id, updates) => {
    try {
      const response = await api.patch(`/events/${id}/`, updates);
      return { success: true, event: response.data };
    } catch (error) {
      console.error('Error updating event:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Event update failed' 
      };
    }
  },
  
  // Delete event
  deleteEvent: async (id) => {
    try {
      await api.delete(`/events/${id}/`);
      return { success: true };
    } catch (error) {
      console.error('Error deleting event:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Event deletion failed' 
      };
    }
  },
  
  // Register for event
  registerForEvent: async (eventId) => {
    try {
      const response = await api.post('/events/registrations/', {
        event_id: eventId
      });
      return { success: true, registration: response.data };
    } catch (error) {
      console.error('Error registering for event:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Registration failed' 
      };
    }
  },
  
  // Get user's event registrations
  getMyRegistrations: async () => {
    try {
      const response = await api.get('/events/registrations/');
      return response.data;
    } catch (error) {
      console.error('Error getting registrations:', error);
      return [];
    }
  },
  
  // Submit event proposal
  submitEventProposal: async (proposalData) => {
    try {
      const response = await api.post('/events/proposals/', proposalData);
      return { success: true, proposal: response.data };
    } catch (error) {
      console.error('Error submitting proposal:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Proposal submission failed' 
      };
    }
  },
  
  // Get event proposals
  getEventProposals: async () => {
    try {
      const response = await api.get('/events/proposals/');
      return response.data;
    } catch (error) {
      console.error('Error getting proposals:', error);
      return [];
    }
  },
  
  // Check-in attendee (organizer/admin only)
  checkInAttendee: async (qrCode) => {
    try {
      const response = await api.post(`/events/check-in/${qrCode}/`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error checking in:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.error || 'Check-in failed' 
      };
    }
  }
};

export default eventService;