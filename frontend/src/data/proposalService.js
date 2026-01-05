// src/data/proposalService.js
class ProposalService {
  constructor() {
    this.STORAGE_KEY = 'proposals';
  }

  getProposals() {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  saveProposals(proposals) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(proposals));
  }

  addProposal(proposal) {
    const proposals = this.getProposals();
    proposals.push(proposal);
    this.saveProposals(proposals);
    return proposals;
  }

  updateProposal(id, updates) {
    const proposals = this.getProposals();
    const index = proposals.findIndex(p => p.id === id);
    
    if (index !== -1) {
      proposals[index] = { ...proposals[index], ...updates };
      this.saveProposals(proposals);
    }
    
    return proposals;
  }

  deleteProposal(id) {
    const proposals = this.getProposals();
    const filtered = proposals.filter(p => p.id !== id);
    this.saveProposals(filtered);
    return filtered;
  }

  getProposalStats() {
    const proposals = this.getProposals();
    
    return {
      total: proposals.length,
      pending: proposals.filter(p => p.status === 'pending').length,
      approved: proposals.filter(p => p.status === 'approved').length,
      rejected: proposals.filter(p => p.status === 'rejected').length,
      totalBudget: proposals.reduce((sum, p) => sum + (p.budget || 0), 0)
    };
  }

  filterProposals(filters) {
    let proposals = this.getProposals();

    if (filters.status && filters.status !== 'all') {
      proposals = proposals.filter(p => p.status === filters.status);
    }

    if (filters.type) {
      proposals = proposals.filter(p => p.type === filters.type);
    }

    return proposals;
  }
}

export const proposalService = new ProposalService();