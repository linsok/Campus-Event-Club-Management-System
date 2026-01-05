// src/data/aiService.js
class AIService {
  async sendMessage(message, context = {}) {
    // For now, this is a mock service
    // Later integrate with actual AI API (OpenAI, Claude, etc.)
    
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock response - replace with actual AI call
        const mockResponses = [
          "I understand you're asking about event planning. Could you please specify what aspect you'd like help with?",
          "I'll help you create a comprehensive budget plan for your event.",
          "Here's a complete list of documents you'll need for your campus event.",
          "Let me guide you through the venue selection process with these important considerations.",
          "I've prepared a marketing strategy guide to help you promote your event effectively."
        ];
        
        resolve({
          response: mockResponses[Math.floor(Math.random() * mockResponses.length)],
          note: null,
          timestamp: new Date().toISOString()
        });
      }, 1000);
    });
  }

  async generateProposal(type, details) {
    // Generate proposal based on type (event/club) and details
    return {
      title: `${type} Proposal Template`,
      content: `This is a template for ${type} proposal. Customize it based on your needs.`,
      sections: [
        { title: 'Executive Summary', content: details.summary || '' },
        { title: 'Budget', content: details.budget || '' },
        { title: 'Timeline', content: details.timeline || '' }
      ]
    };
  }
}

export const aiService = new AIService();