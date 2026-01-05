// src/pages/Proposals.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../hooks/useAuth';
import EventProposalModal from '../components/Proposals/EventProposalModal';
import ClubProposalModal from '../components/Proposals/ClubProposalModal';
import AIAdvisorModal from '../components/Proposals/AIAdvisorModal';
import { toast } from '../utils/helpers';
import '../styles/style.css';

const Proposals = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [proposals, setProposals] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiContext, setAiContext] = useState('');

  // Check authorization on mount
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (user.role !== 'organizer') {
      toast('Proposals are available for organizers only.', 'error');
      setTimeout(() => navigate('/dashboard'), 1000);
      return;
    }
    
    loadProposals();
  }, [user, navigate]);

  // Load proposals from localStorage
  const loadProposals = () => {
    const stored = localStorage.getItem('proposals');
    if (stored) {
      setProposals(JSON.parse(stored));
    } else {
      // Generate sample proposals for new users
      const sampleProposals = generateSampleProposals();
      localStorage.setItem('proposals', JSON.stringify(sampleProposals));
      setProposals(sampleProposals);
    }
  };

  const saveProposals = (updatedProposals) => {
    localStorage.setItem('proposals', JSON.stringify(updatedProposals));
    setProposals(updatedProposals);
  };

  const generateSampleProposals = () => {
    const sample = [
      {
        id: 1,
        type: 'event',
        title: 'Tech Innovation Summit',
        description: 'Annual technology conference featuring industry leaders and workshops.',
        date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        venue: 'Main Auditorium',
        participants: 200,
        budget: 5000,
        status: 'pending',
        submittedBy: `${user?.firstName} ${user?.lastName}`,
        submittedByEmail: user?.email,
        submittedDate: new Date().toISOString()
      },
      {
        id: 2,
        type: 'club',
        name: 'AI Research Club',
        mission: 'To explore and advance artificial intelligence research among students.',
        faculty: 'Engineering',
        members: 15,
        budget: 2500,
        status: 'pending',
        submittedBy: `${user?.firstName} ${user?.lastName}`,
        submittedByEmail: user?.email,
        submittedDate: new Date().toISOString()
      },
      {
        id: 3,
        type: 'event',
        title: 'Music Festival',
        description: 'Annual campus music festival featuring student bands.',
        date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
        venue: 'Sports Ground',
        participants: 500,
        budget: 8000,
        status: 'approved',
        submittedBy: `${user?.firstName} ${user?.lastName}`,
        submittedByEmail: user?.email,
        submittedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 4,
        type: 'club',
        name: 'Environmental Society',
        mission: 'Promoting sustainability and environmental awareness on campus.',
        faculty: 'Science',
        members: 25,
        budget: 1800,
        status: 'rejected',
        submittedBy: `${user?.firstName} ${user?.lastName}`,
        submittedByEmail: user?.email,
        submittedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    return sample;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'var(--warning-color)';
      case 'approved': return 'var(--success-color)';
      case 'rejected': return 'var(--danger-color)';
      default: return 'var(--text-secondary)';
    }
  };

  const getFilteredProposals = () => {
    if (filter === 'all') return proposals;
    return proposals.filter(p => p.status === filter);
  };

  const handleEditProposal = (proposalId) => {
    toast('Edit functionality will be implemented soon!', 'info');
  };

  const handleDeleteProposal = (proposalId) => {
    if (window.confirm('Are you sure you want to delete this proposal?')) {
      const updatedProposals = proposals.filter(p => p.id !== proposalId);
      saveProposals(updatedProposals);
      toast('Proposal deleted successfully!', 'success');
    }
  };

  const handleOpenAIAdvisor = (context) => {
    setAiContext(context);
    setIsAIModalOpen(true);
  };

  const handleSubmitEventProposal = (proposalData) => {
    const newProposal = {
      id: Date.now(),
      type: 'event',
      ...proposalData,
      status: 'pending',
      submittedBy: `${user.firstName} ${user.lastName}`,
      submittedByEmail: user.email,
      submittedDate: new Date().toISOString()
    };

    const updatedProposals = [...proposals, newProposal];
    saveProposals(updatedProposals);
    
    toast('Event proposal submitted successfully!', 'success');
    setIsEventModalOpen(false);
  };

  const handleSubmitClubProposal = (proposalData) => {
    const newProposal = {
      id: Date.now(),
      type: 'club',
      ...proposalData,
      status: 'pending',
      submittedBy: `${user.firstName} ${user.lastName}`,
      submittedByEmail: user.email,
      submittedDate: new Date().toISOString()
    };

    const updatedProposals = [...proposals, newProposal];
    saveProposals(updatedProposals);
    
    toast('Club proposal submitted successfully!', 'success');
    setIsClubModalOpen(false);
  };

  const renderProposalCard = (proposal) => {
    const isEvent = proposal.type === 'event';
    
    return (
      <div 
        key={proposal.id} 
        className="proposal-card"
        style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '1rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          borderLeft: `4px solid ${getStatusColor(proposal.status)}`
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '1rem'
        }}>
          <div>
            <h3 style={{ 
              margin: 0, 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              color: 'var(--text-primary)'
            }}>
              <i className={`fas ${isEvent ? 'fa-calendar' : 'fa-users'}`} 
                 style={{ color: 'var(--primary-color)' }}></i>
              {proposal.title || proposal.name}
            </h3>
            <p style={{ 
              margin: '0.25rem 0 0 0', 
              color: 'var(--text-secondary)', 
              fontSize: '0.9rem' 
            }}>
              Submitted by {proposal.submittedBy} on {formatDate(proposal.submittedDate)}
            </p>
          </div>
          <span style={{
            padding: '0.25rem 0.75rem',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            backgroundColor: `${getStatusColor(proposal.status)}15`,
            color: getStatusColor(proposal.status),
            border: `1px solid ${getStatusColor(proposal.status)}30`
          }}>
            {proposal.status}
          </span>
        </div>

        {/* Description */}
        <p style={{ 
          margin: '1rem 0', 
          color: 'var(--text-primary)',
          lineHeight: '1.6'
        }}>
          {proposal.description || proposal.mission}
        </p>

        {/* Details Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '1rem',
          marginTop: '1rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-color)'
        }}>
          {isEvent ? (
            <>
              <div>
                <strong style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.875rem' }}>Date</strong>
                <span style={{ color: 'var(--text-primary)' }}>{formatDate(proposal.date)}</span>
              </div>
              <div>
                <strong style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.875rem' }}>Venue</strong>
                <span style={{ color: 'var(--text-primary)' }}>{proposal.venue}</span>
              </div>
              <div>
                <strong style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.875rem' }}>Expected</strong>
                <span style={{ color: 'var(--text-primary)' }}>{proposal.participants} participants</span>
              </div>
            </>
          ) : (
            <>
              <div>
                <strong style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.875rem' }}>Faculty</strong>
                <span style={{ color: 'var(--text-primary)' }}>{proposal.faculty}</span>
              </div>
              <div>
                <strong style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.875rem' }}>Members</strong>
                <span style={{ color: 'var(--text-primary)' }}>{proposal.members}</span>
              </div>
            </>
          )}
          <div>
            <strong style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.875rem' }}>Budget</strong>
            <span style={{ color: 'var(--text-primary)' }}>${proposal.budget}</span>
          </div>
        </div>

        {/* Actions for pending proposals */}
        {proposal.status === 'pending' && (
          <div style={{
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            gap: '0.5rem'
          }}>
            <button 
              className="btn btn-sm btn-primary"
              onClick={() => handleEditProposal(proposal.id)}
            >
              <i className="fas fa-edit"></i> Edit
            </button>
            <button 
              className="btn btn-sm btn-outline"
              onClick={() => handleDeleteProposal(proposal.id)}
            >
              <i className="fas fa-trash"></i> Delete
            </button>
          </div>
        )}
      </div>
    );
  };

  const filteredProposals = getFilteredProposals();

  return (
    <Layout>
      <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
        <section style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
          <div className="container">
            {/* Page Header */}
            <div className="page-header" style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '2rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <h1 style={{ margin: 0 }}>
                <i className="fas fa-file-alt" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }}></i>
                My Proposals
              </h1>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button 
                  className="btn btn-primary" 
                  onClick={() => setIsEventModalOpen(true)}
                >
                  <i className="fas fa-plus"></i> New Event Proposal
                </button>
                <button 
                  className="btn btn-outline" 
                  onClick={() => setIsClubModalOpen(true)}
                >
                  <i className="fas fa-plus"></i> New Club Proposal
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="tabs" style={{
              display: 'flex',
              gap: '1rem',
              marginBottom: '2rem',
              padding: '0.5rem',
              background: 'white',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <button 
                className={`tab-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontWeight: filter === 'all' ? '600' : '400',
                  color: filter === 'all' ? 'var(--primary-color)' : 'var(--text-secondary)',
                  borderRadius: '4px',
                  transition: 'all 0.2s ease'
                }}
              >
                All Proposals
                {filter === 'all' && (
                  <span style={{
                    marginLeft: '0.5rem',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)'
                  }}>
                    ({proposals.length})
                  </span>
                )}
              </button>
              <button 
                className={`tab-btn ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontWeight: filter === 'pending' ? '600' : '400',
                  color: filter === 'pending' ? 'var(--warning-color)' : 'var(--text-secondary)',
                  borderRadius: '4px',
                  transition: 'all 0.2s ease'
                }}
              >
                Pending
                <span style={{
                  marginLeft: '0.5rem',
                  fontSize: '0.875rem',
                  color: 'var(--text-secondary)'
                }}>
                  ({proposals.filter(p => p.status === 'pending').length})
                </span>
              </button>
              <button 
                className={`tab-btn ${filter === 'approved' ? 'active' : ''}`}
                onClick={() => setFilter('approved')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontWeight: filter === 'approved' ? '600' : '400',
                  color: filter === 'approved' ? 'var(--success-color)' : 'var(--text-secondary)',
                  borderRadius: '4px',
                  transition: 'all 0.2s ease'
                }}
              >
                Approved
                <span style={{
                  marginLeft: '0.5rem',
                  fontSize: '0.875rem',
                  color: 'var(--text-secondary)'
                }}>
                  ({proposals.filter(p => p.status === 'approved').length})
                </span>
              </button>
              <button 
                className={`tab-btn ${filter === 'rejected' ? 'active' : ''}`}
                onClick={() => setFilter('rejected')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontWeight: filter === 'rejected' ? '600' : '400',
                  color: filter === 'rejected' ? 'var(--danger-color)' : 'var(--text-secondary)',
                  borderRadius: '4px',
                  transition: 'all 0.2s ease'
                }}
              >
                Rejected
                <span style={{
                  marginLeft: '0.5rem',
                  fontSize: '0.875rem',
                  color: 'var(--text-secondary)'
                }}>
                  ({proposals.filter(p => p.status === 'rejected').length})
                </span>
              </button>
            </div>

            {/* Proposals List */}
            <div className="proposals-list" id="proposalsList">
              {filteredProposals.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem 2rem',
                  background: 'white',
                  borderRadius: '12px',
                  border: '2px dashed var(--border-color)'
                }}>
                  <i className="fas fa-file-alt" style={{ 
                    fontSize: '3rem', 
                    color: 'var(--text-secondary)', 
                    marginBottom: '1rem' 
                  }}></i>
                  <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    No proposals found
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    {filter === 'all' 
                      ? "You haven't created any proposals yet."
                      : `You don't have any ${filter} proposals.`
                    }
                  </p>
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button 
                      className="btn btn-primary" 
                      onClick={() => setIsEventModalOpen(true)}
                    >
                      <i className="fas fa-plus"></i> Create Event Proposal
                    </button>
                    <button 
                      className="btn btn-outline" 
                      onClick={() => setIsClubModalOpen(true)}
                    >
                      <i className="fas fa-plus"></i> Create Club Proposal
                    </button>
                  </div>
                </div>
              ) : (
                filteredProposals.map(renderProposalCard)
              )}
            </div>

            {/* Stats */}
            {proposals.length > 0 && (
              <div style={{
                marginTop: '2rem',
                padding: '1.5rem',
                background: 'white',
                borderRadius: '12px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1.5rem'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                    {proposals.length}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Proposals</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--warning-color)' }}>
                    {proposals.filter(p => p.status === 'pending').length}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Pending</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success-color)' }}>
                    {proposals.filter(p => p.status === 'approved').length}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Approved</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--danger-color)' }}>
                    {proposals.filter(p => p.status === 'rejected').length}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Rejected</div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Modals */}
      {isEventModalOpen && (
        <EventProposalModal
          isOpen={isEventModalOpen}
          onClose={() => setIsEventModalOpen(false)}
          onSubmit={handleSubmitEventProposal}
          onOpenAIAdvisor={handleOpenAIAdvisor}
        />
      )}

      {isClubModalOpen && (
        <ClubProposalModal
          isOpen={isClubModalOpen}
          onClose={() => setIsClubModalOpen(false)}
          onSubmit={handleSubmitClubProposal}
          onOpenAIAdvisor={handleOpenAIAdvisor}
        />
      )}

      {isAIModalOpen && (
        <AIAdvisorModal
          isOpen={isAIModalOpen}
          onClose={() => setIsAIModalOpen(false)}
          context={aiContext}
        />
      )}
    </Layout>
  );
};

export default Proposals;