import api from './api';

export const clubService = {
  // Get all clubs
  getClubs: async (params = {}) => {
    try {
      const response = await api.get('/clubs/', { params });
      return response.data;
    } catch (error) {
      console.error('Error getting clubs:', error);
      return [];
    }
  },
  
  // Get single club
  getClubById: async (id) => {
    try {
      const response = await api.get(`/clubs/${id}/`);
      return response.data;
    } catch (error) {
      console.error('Error getting club:', error);
      return null;
    }
  },
  
  // Create club
  createClub: async (clubData) => {
    try {
      const response = await api.post('/clubs/', clubData);
      return { success: true, club: response.data };
    } catch (error) {
      console.error('Error creating club:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Club creation failed' 
      };
    }
  },
  
  // Update club
  updateClub: async (id, updates) => {
    try {
      const response = await api.patch(`/clubs/${id}/`, updates);
      return { success: true, club: response.data };
    } catch (error) {
      console.error('Error updating club:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Club update failed' 
      };
    }
  },
  
  // Join club
  joinClub: async (clubId) => {
    try {
      const response = await api.post(`/clubs/${clubId}/members/`, {});
      return { success: true, membership: response.data };
    } catch (error) {
      console.error('Error joining club:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Failed to join club' 
      };
    }
  },
  
  // Get club members
  getClubMembers: async (clubId) => {
    try {
      const response = await api.get(`/clubs/${clubId}/members/`);
      return response.data;
    } catch (error) {
      console.error('Error getting club members:', error);
      return [];
    }
  },
  
  // Submit club proposal
  submitClubProposal: async (proposalData) => {
    try {
      const response = await api.post('/clubs/proposals/', proposalData);
      return { success: true, proposal: response.data };
    } catch (error) {
      console.error('Error submitting club proposal:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Proposal submission failed' 
      };
    }
  },
  
  // Get club proposals
  getClubProposals: async () => {
    try {
      const response = await api.get('/clubs/proposals/');
      return response.data;
    } catch (error) {
      console.error('Error getting club proposals:', error);
      return [];
    }
  },
  
  // Approve club member (organizer/admin only)
  approveClubMember: async (memberId) => {
    try {
      const response = await api.post(`/clubs/members/${memberId}/approve/`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error approving member:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.error || 'Approval failed' 
      };
    }
  }
};

export default clubService;