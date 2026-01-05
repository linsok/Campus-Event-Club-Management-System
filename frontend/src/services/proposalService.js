import api from './api';

export const proposalService = {
  // AI Analysis
  analyzeProposal: async (analysisData) => {
    try {
      const response = await api.post('/proposals/ai-analysis/', analysisData);
      return { success: true, analysis: response.data };
    } catch (error) {
      console.error('Error analyzing proposal:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Analysis failed' 
      };
    }
  },
  
  // Get proposal templates
  getTemplates: async () => {
    try {
      const response = await api.get('/proposals/templates/');
      return response.data;
    } catch (error) {
      console.error('Error getting templates:', error);
      return [];
    }
  },
  
  // Get feedback for proposal
  getProposalFeedback: async (proposalType, proposalId) => {
    try {
      const response = await api.get(`/proposals/feedback/${proposalType}/${proposalId}/`);
      return response.data;
    } catch (error) {
      console.error('Error getting feedback:', error);
      return [];
    }
  },
  
  // Resolve feedback
  resolveFeedback: async (feedbackId) => {
    try {
      const response = await api.post(`/proposals/feedback/${feedbackId}/resolve/`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error resolving feedback:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Resolution failed' 
      };
    }
  }
};

export default proposalService;