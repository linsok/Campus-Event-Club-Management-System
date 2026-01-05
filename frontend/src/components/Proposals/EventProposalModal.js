// src/components/Proposals/EventProposalModal.jsx
import React, { useState, useEffect } from 'react';

const EventProposalModal = ({ isOpen, onClose, onSubmit, onOpenAIAdvisor }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    venue: '',
    participants: '',
    budgetItems: [{ name: '', amount: '' }]
  });

  useEffect(() => {
    if (isOpen) {
      // Set default date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setFormData(prev => ({
        ...prev,
        date: tomorrow.toISOString().split('T')[0]
      }));
    }
  }, [isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBudgetItemChange = (index, field, value) => {
    const updatedItems = [...formData.budgetItems];
    updatedItems[index][field] = value;
    setFormData(prev => ({
      ...prev,
      budgetItems: updatedItems
    }));
  };

  const addBudgetItem = () => {
    setFormData(prev => ({
      ...prev,
      budgetItems: [...prev.budgetItems, { name: '', amount: '' }]
    }));
  };

  const removeBudgetItem = (index) => {
    if (formData.budgetItems.length > 1) {
      const updatedItems = formData.budgetItems.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        budgetItems: updatedItems
      }));
    }
  };

  const calculateTotalBudget = () => {
    return formData.budgetItems.reduce((total, item) => {
      return total + (parseFloat(item.amount) || 0);
    }, 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const totalBudget = calculateTotalBudget();
    const proposalData = {
      title: formData.title,
      description: formData.description,
      date: formData.date,
      venue: formData.venue,
      participants: parseInt(formData.participants),
      budget: totalBudget
    };

    onSubmit(proposalData);
    setFormData({
      title: '',
      description: '',
      date: '',
      venue: '',
      participants: '',
      budgetItems: [{ name: '', amount: '' }]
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
            <i className="fas fa-calendar-plus" style={{ color: 'var(--primary-color)' }}></i>
            Event Proposal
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
          {/* Event Details Section */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ 
              marginBottom: '1rem', 
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              Event Details
            </h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="eventProposalTitle" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Event Title *
              </label>
              <input
                type="text"
                id="eventProposalTitle"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '8px',
                  fontSize: '1rem'
                }}
                placeholder="Enter event title"
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="eventProposalDesc" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Description *
              </label>
              <textarea
                id="eventProposalDesc"
                name="description"
                value={formData.description}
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
                placeholder="Describe your event in detail"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label htmlFor="eventProposalDate" style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: '600',
                  color: 'var(--text-primary)'
                }}>
                  Proposed Date *
                </label>
                <input
                  type="date"
                  id="eventProposalDate"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '1rem'
                  }}
                />
              </div>
              <div>
                <label htmlFor="eventProposalVenue" style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: '600',
                  color: 'var(--text-primary)'
                }}>
                  Venue *
                </label>
                <input
                  type="text"
                  id="eventProposalVenue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '1rem'
                  }}
                  placeholder="Enter venue name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="eventProposalParticipants" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Expected Participants *
              </label>
              <input
                type="number"
                id="eventProposalParticipants"
                name="participants"
                value={formData.participants}
                onChange={handleInputChange}
                min="1"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '8px',
                  fontSize: '1rem'
                }}
                placeholder="Enter expected number of participants"
              />
            </div>
          </div>

          {/* Budget Planning Section */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ 
              marginBottom: '1rem', 
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              Budget Planning
              <button
                type="button"
                onClick={() => onOpenAIAdvisor('budget')}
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

            <div id="budgetItems" style={{ marginBottom: '1rem' }}>
              {formData.budgetItems.map((item, index) => (
                <div key={index} className="budget-item" style={{
                  display: 'flex',
                  gap: '1rem',
                  marginBottom: '0.75rem',
                  alignItems: 'center'
                }}>
                  <input
                    type="text"
                    placeholder="Item (e.g., Venue)"
                    value={item.name}
                    onChange={(e) => handleBudgetItemChange(index, 'name', e.target.value)}
                    style={{
                      flex: 2,
                      padding: '0.75rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  <input
                    type="number"
                    placeholder="Amount"
                    value={item.amount}
                    onChange={(e) => handleBudgetItemChange(index, 'amount', e.target.value)}
                    min="0"
                    step="0.01"
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      border: '2px solid var(--border-color)',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => removeBudgetItem(index)}
                    style={{
                      background: 'var(--danger-color)',
                      border: 'none',
                      color: 'white',
                      width: '2.5rem',
                      height: '2.5rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: formData.budgetItems.length > 1 ? 1 : 0.5
                    }}
                    disabled={formData.budgetItems.length <= 1}
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={addBudgetItem}
              style={{ marginBottom: '1rem' }}
            >
              <i className="fas fa-plus"></i> Add Item
            </button>

            <div className="budget-total" style={{
              padding: '1rem',
              background: 'var(--light-bg)',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <strong style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                Total Budget: ${calculateTotalBudget().toFixed(2)}
              </strong>
            </div>
          </div>

          {/* Document Upload Section */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ 
              marginBottom: '1rem', 
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              Required Documents
              <button
                type="button"
                onClick={() => onOpenAIAdvisor('documents')}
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
                title="Get AI Suggestions"
              >
                <i className="fas fa-robot"></i>
                <span style={{ fontSize: '0.875rem' }}>AI Suggestions</span>
              </button>
            </h3>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Upload Supporting Documents
              </label>
              <div style={{
                border: '2px dashed var(--border-color)',
                borderRadius: '8px',
                padding: '2rem',
                textAlign: 'center',
                cursor: 'pointer'
              }}>
                <i className="fas fa-cloud-upload-alt" style={{
                  fontSize: '2.5rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '1rem'
                }}></i>
                <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>
                  Drag & drop files here or click to browse
                </p>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => document.getElementById('fileUpload').click()}
                >
                  Choose Files
                </button>
                <input
                  type="file"
                  id="fileUpload"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.png"
                  style={{ display: 'none' }}
                />
              </div>
              <small style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', display: 'block' }}>
                Permission letters, sponsorship agreements, venue booking confirmations, etc.
              </small>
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
            >
              Submit Proposal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventProposalModal;