// src/components/Proposals/ClubProposalModal.jsx
import React, { useState } from 'react';

const ClubProposalModal = ({ isOpen, onClose, onSubmit, onOpenAIAdvisor }) => {
  const [formData, setFormData] = useState({
    name: '',
    mission: '',
    faculty: '',
    budget: '',
    budgetJustification: '',
    foundingMembers: [
      { name: '', studentId: '', email: '' }
    ]
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleMemberChange = (index, field, value) => {
    const updatedMembers = [...formData.foundingMembers];
    updatedMembers[index][field] = value;
    setFormData(prev => ({
      ...prev,
      foundingMembers: updatedMembers
    }));
  };

  const addMember = () => {
    setFormData(prev => ({
      ...prev,
      foundingMembers: [...prev.foundingMembers, { name: '', studentId: '', email: '' }]
    }));
  };

  const removeMember = (index) => {
    if (formData.foundingMembers.length > 1) {
      const updatedMembers = formData.foundingMembers.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        foundingMembers: updatedMembers
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const proposalData = {
      name: formData.name,
      mission: formData.mission,
      faculty: formData.faculty,
      budget: parseInt(formData.budget),
      members: formData.foundingMembers.filter(m => m.name.trim()).length
    };

    onSubmit(proposalData);
    setFormData({
      name: '',
      mission: '',
      faculty: '',
      budget: '',
      budgetJustification: '',
      foundingMembers: [{ name: '', studentId: '', email: '' }]
    });
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 9998,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '800px',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <i className="fas fa-users" style={{ color: 'var(--primary-color)' }}></i>
            Club Proposal
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'var(--text-secondary)'
            }}
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
          {/* Club Information Section */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ 
              marginBottom: '1rem', 
              color: 'var(--text-primary)'
            }}>
              Club Information
            </h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="clubProposalName" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Club Name *
              </label>
              <input
                type="text"
                id="clubProposalName"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '8px',
                  fontSize: '1rem'
                }}
                placeholder="Enter club name"
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="clubProposalMission" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Mission & Goals *
              </label>
              <textarea
                id="clubProposalMission"
                name="mission"
                value={formData.mission}
                onChange={handleInputChange}
                rows="4"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  resize: 'vertical'
                }}
                placeholder="Describe your club's mission, goals, and activities"
              />
            </div>

            <div>
              <label htmlFor="clubProposalFaculty" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Faculty/Department *
              </label>
              <select
                id="clubProposalFaculty"
                name="faculty"
                value={formData.faculty}
                onChange={handleInputChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  backgroundColor: 'white'
                }}
              >
                <option value="">Select Faculty</option>
                <option value="engineering">Engineering</option>
                <option value="science">Science</option>
                <option value="arts">Arts</option>
                <option value="business">Business</option>
                <option value="medicine">Medicine</option>
                <option value="law">Law</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Founding Members Section */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ 
              marginBottom: '1rem', 
              color: 'var(--text-primary)'
            }}>
              Founding Members (Minimum 5)
              <span style={{
                marginLeft: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: 'normal',
                color: 'var(--text-secondary)'
              }}>
                {formData.foundingMembers.filter(m => m.name.trim()).length} members added
              </span>
            </h3>

            <div id="foundingMembers" style={{ marginBottom: '1rem' }}>
              {formData.foundingMembers.map((member, index) => (
                <div key={index} className="member-item" style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr auto',
                  gap: '1rem',
                  marginBottom: '0.75rem',
                  alignItems: 'center'
                }}>
                  <input
                    type="text"
                    placeholder="Name"
                    value={member.name}
                    onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                    style={{
                      padding: '0.75rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Student ID"
                    value={member.studentId}
                    onChange={(e) => handleMemberChange(index, 'studentId', e.target.value)}
                    style={{
                      padding: '0.75rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={member.email}
                    onChange={(e) => handleMemberChange(index, 'email', e.target.value)}
                    style={{
                      padding: '0.75rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => removeMember(index)}
                    style={{
                      background: formData.foundingMembers.length > 1 ? 'var(--danger-color)' : 'var(--border-color)',
                      border: 'none',
                      color: 'white',
                      width: '2.5rem',
                      height: '2.5rem',
                      borderRadius: '6px',
                      cursor: formData.foundingMembers.length > 1 ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    disabled={formData.foundingMembers.length <= 1}
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={addMember}
            >
              <i className="fas fa-plus"></i> Add Member
            </button>
          </div>

          {/* Budget Section */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ 
              marginBottom: '1rem', 
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              Annual Budget
              <button
                type="button"
                onClick={() => onOpenAIAdvisor('club-budget')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary-color)',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
                title="Get AI Help"
              >
                <i className="fas fa-robot"></i>
                <span style={{ fontSize: '0.875rem' }}>AI Help</span>
              </button>
            </h3>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="clubBudget" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Estimated Annual Budget *
              </label>
              <input
                type="number"
                id="clubBudget"
                name="budget"
                value={formData.budget}
                onChange={handleInputChange}
                min="0"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '8px',
                  fontSize: '1rem'
                }}
                placeholder="Enter estimated budget"
              />
            </div>

            <div>
              <label htmlFor="clubBudgetJustification" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Budget Justification *
              </label>
              <textarea
                id="clubBudgetJustification"
                name="budgetJustification"
                value={formData.budgetJustification}
                onChange={handleInputChange}
                rows="3"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  resize: 'vertical'
                }}
                placeholder="Explain how the budget will be used (e.g., events, equipment, marketing)"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '1rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border-color)'
          }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={formData.foundingMembers.filter(m => m.name.trim()).length < 5}
            >
              Submit Proposal
              {formData.foundingMembers.filter(m => m.name.trim()).length < 5 && (
                <span style={{ 
                  marginLeft: '0.5rem', 
                  fontSize: '0.875rem',
                  color: 'var(--warning-color)'
                }}>
                  (Need {5 - formData.foundingMembers.filter(m => m.name.trim()).length} more members)
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClubProposalModal;