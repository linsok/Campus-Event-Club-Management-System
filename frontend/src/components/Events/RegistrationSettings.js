import React, { useState, useEffect } from 'react';

const RegistrationSettings = ({
  formData,
  handleInputChange,
  imageUrls,
  handleImageUpload,
  budget,
  customQuestions,
  addCustomQuestion,
  updateCustomQuestion,
  removeCustomQuestion
}) => {
  const [showOptions, setShowOptions] = useState({});
  
  useEffect(() => {
    // Initialize showOptions for each question
    const initialShowOptions = {};
    customQuestions.forEach(q => {
      initialShowOptions[q.id] = ['select', 'radio', 'checkbox'].includes(q.type);
    });
    setShowOptions(initialShowOptions);
  }, [customQuestions]);
  
  const handleQuestionTypeChange = (id, type) => {
    updateCustomQuestion(id, 'type', type);
    setShowOptions(prev => ({
      ...prev,
      [id]: ['select', 'radio', 'checkbox'].includes(type)
    }));
  };
  
  const handleOptionsChange = (id, value) => {
    const options = value.split('\n').map(opt => opt.trim()).filter(opt => opt);
    updateCustomQuestion(id, 'options', options);
  };
  
  return (
    <div className="form-section">
      <h3>Registration Settings</h3>
      <div className="form-group">
        <label className="checkbox-label">
          <input 
            type="checkbox" 
            id="requiresRegistration" 
            name="requiresRegistration" 
            checked={formData.requiresRegistration}
            onChange={handleInputChange}
          />
          <span>Requires Registration</span>
        </label>
      </div>
      
      {formData.requiresRegistration && (
        <div id="registrationSettings" style={{ marginTop: '1.5rem' }}>
          <div className="form-group">
            <label className="checkbox-label">
              <input 
                type="checkbox" 
                id="requiresApproval" 
                name="requiresApproval"
                checked={formData.requiresApproval}
                onChange={handleInputChange}
              />
              <span>Require Organizer Approval Before Joining</span>
            </label>
            <small className="form-hint">
              When enabled, participants must wait for your approval before they can join
            </small>
          </div>
          
          <div className="form-group">
            <label className="checkbox-label">
              <input 
                type="checkbox" 
                name="generateQR"
                checked={formData.generateQR}
                onChange={handleInputChange}
              />
              <span>Generate QR Code Tickets</span>
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="ticketType">Ticket Type *</label>
            <select 
              id="ticketType" 
              name="ticketType"
              value={formData.ticketType}
              onChange={handleInputChange}
              required
            >
              <option value="free">Free Event</option>
              <option value="paid">Paid Event</option>
              <option value="donation">Donation-Based Event</option>
              <option value="sponsored">Sponsored Event</option>
            </select>
          </div>

          {/* Paid Event Settings */}
          {formData.ticketType === 'paid' && (
            <div id="paymentSettings" style={{ display: 'block' }}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ticketPrice">Ticket Price (USD) *</label>
                  <input 
                    type="number" 
                    id="ticketPrice" 
                    name="ticketPrice"
                    value={formData.ticketPrice}
                    onChange={handleInputChange}
                    placeholder="0.00" 
                    min="0" 
                    step="0.01" 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="expectedTickets">Expected Tickets *</label>
                  <input 
                    type="number" 
                    id="expectedTickets" 
                    name="expectedTickets"
                    value={formData.expectedTickets}
                    onChange={handleInputChange}
                    placeholder="100" 
                    min="1" 
                  />
                </div>
              </div>

              <div className="payment-summary" style={{ 
                background: '#f8f9fa', 
                padding: '1.5rem', 
                borderRadius: '8px', 
                border: '1px solid var(--border-color)' 
              }}>
                <h4 style={{ margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
                  <i className="fas fa-calculator"></i> Budget Summary
                </h4>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                  gap: '1rem' 
                }}>
                  <div>
                    <small style={{ color: 'var(--text-secondary)' }}>Expected Revenue</small>
                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--success-color)' }}>
                      ${budget.expectedRevenue.toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <small style={{ color: 'var(--text-secondary)' }}>Platform Fee (3%)</small>
                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--warning-color)' }}>
                      ${budget.platformFee.toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <small style={{ color: 'var(--text-secondary)' }}>Net Budget</small>
                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--primary-color)' }}>
                      ${budget.netBudget.toFixed(2)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label>Payment Information</label>
                <div className="payment-info-box" style={{ 
                  background: '#e3f2fd', 
                  padding: '1.5rem', 
                  borderRadius: '8px', 
                  border: '1px solid #2196f3' 
                }}>
                  <h5 style={{ margin: '0 0 1rem 0', color: '#1976d2' }}>
                    <i className="fas fa-qrcode"></i> KHQR Payment Setup
                  </h5>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    gap: '1rem', 
                    alignItems: 'start' 
                  }}>
                    <div>
                      <label htmlFor="organizerName">Account Name *</label>
                      <input 
                        type="text" 
                        id="organizerName" 
                        name="organizerName"
                        value={formData.organizerName}
                        onChange={handleInputChange}
                        placeholder="Your Name" 
                        style={{ 
                          width: '100%', 
                          padding: '0.5rem', 
                          border: '1px solid #ccc', 
                          borderRadius: '4px' 
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor="organizerPhone">Phone Number *</label>
                      <input 
                        type="tel" 
                        id="organizerPhone" 
                        name="organizerPhone"
                        value={formData.organizerPhone}
                        onChange={handleInputChange}
                        placeholder="+855 12 345 678" 
                        style={{ 
                          width: '100%', 
                          padding: '0.5rem', 
                          border: '1px solid #ccc', 
                          borderRadius: '4px' 
                        }}
                      />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label htmlFor="khqrUpload">Upload KHQR Code</label>
                    <div 
                      className="file-upload-area" 
                      style={{ 
                        border: '2px dashed #2196f3', 
                        background: '#f3f8ff' 
                      }}
                      onClick={() => document.getElementById('khqrUpload').click()}
                    >
                      <i className="fas fa-qrcode" style={{ fontSize: '2rem', color: '#2196f3' }}></i>
                      <p>Upload your KHQR code image</p>
                      <input 
                        type="file" 
                        id="khqrUpload" 
                        accept="image/*" 
                        hidden
                        onChange={(e) => {
                          if (e.target.files[0]) {
                            handleImageUpload('khqr', e.target.files[0]);
                          }
                        }}
                      />
                      <button type="button" className="btn btn-outline">
                        Choose KHQR Image
                      </button>
                    </div>
                    {imageUrls.khqr && (
                      <div id="khqrPreview" className="image-preview">
                        <img src={imageUrls.khqr} alt="KHQR Code" style={{ maxWidth: '200px' }} />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label htmlFor="transactionProof">Upload Transaction Proof (Sample)</label>
                <div 
                  className="file-upload-area"
                  onClick={() => document.getElementById('transactionProof').click()}
                >
                  <i className="fas fa-receipt"></i>
                  <p>Upload sample transaction screenshot for reference</p>
                  <input 
                    type="file" 
                    id="transactionProof" 
                    accept="image/*" 
                    hidden
                    onChange={(e) => {
                      if (e.target.files[0]) {
                        handleImageUpload('transactionProof', e.target.files[0]);
                      }
                    }}
                  />
                  <button type="button" className="btn btn-outline">
                    Choose File
                  </button>
                </div>
                {imageUrls.transactionProof && (
                  <div id="transactionPreview" className="image-preview">
                    <img src={imageUrls.transactionProof} alt="Transaction Proof" style={{ maxWidth: '200px' }} />
                  </div>
                )}
                <small style={{ color: 'var(--text-secondary)' }}>
                  This will be shown as an example to participants
                </small>
              </div>
            </div>
          )}

          {/* Free Event Info */}
          {formData.ticketType === 'free' && (
            <div id="freeEventInfo" style={{ display: 'block', marginTop: '1.5rem' }}>
              <div className="form-group" style={{ 
                background: '#e8f5e8', 
                padding: '1.5rem', 
                borderRadius: '8px', 
                border: '1px solid #4caf50' 
              }}>
                <h5 style={{ margin: '0 0 1rem 0', color: '#2e7d32' }}>
                  <i className="fas fa-gift"></i> Free Event Setup
                </h5>
                <p style={{ margin: '0', color: '#1b5e20' }}>
                  This event is completely free for participants. No payment processing will be required.
                  Participants can register directly and receive their tickets immediately.
                </p>
              </div>
            </div>
          )}

          {/* Donation Event Info */}
          {formData.ticketType === 'donation' && (
            <div id="donationEventInfo" style={{ display: 'block', marginTop: '1.5rem' }}>
              <div className="form-group" style={{ 
                background: '#fff3e0', 
                padding: '1.5rem', 
                borderRadius: '8px', 
                border: '1px solid #ff9800' 
              }}>
                <h5 style={{ margin: '0 0 1rem 0', color: '#e65100' }}>
                  <i className="fas fa-hand-holding-heart"></i> Donation-Based Event
                </h5>
                <p style={{ margin: '0 0 1rem 0', color: '#bf360c' }}>
                  Participants can choose to donate any amount they wish. Optional donations help support the event.
                </p>
                <div className="form-group">
                  <label htmlFor="suggestedDonation">Suggested Donation (USD)</label>
                  <input 
                    type="number" 
                    id="suggestedDonation" 
                    name="suggestedDonation"
                    value={formData.suggestedDonation}
                    onChange={handleInputChange}
                    placeholder="5.00" 
                    min="0" 
                    step="0.01" 
                    style={{ 
                      width: '100%', 
                      padding: '0.5rem', 
                      border: '1px solid #ccc', 
                      borderRadius: '4px' 
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Sponsored Event Info */}
          {formData.ticketType === 'sponsored' && (
            <div id="sponsoredEventInfo" style={{ display: 'block', marginTop: '1.5rem' }}>
              <div className="form-group" style={{ 
                background: '#e1f5fe', 
                padding: '1.5rem', 
                borderRadius: '8px', 
                border: '1px solid #03a9f4' 
              }}>
                <h5 style={{ margin: '0 0 1rem 0', color: '#01579b' }}>
                  <i className="fas fa-handshake"></i> Sponsored Event
                </h5>
                <p style={{ margin: '0 0 1rem 0', color: '#01579b' }}>
                  This event is fully sponsored and free for participants. No payment processing required.
                </p>
                <div className="form-group">
                  <label htmlFor="sponsorName">Sponsor Name</label>
                  <input 
                    type="text" 
                    id="sponsorName" 
                    name="sponsorName"
                    value={formData.sponsorName}
                    onChange={handleInputChange}
                    placeholder="Company or Organization Name" 
                    style={{ 
                      width: '100%', 
                      padding: '0.5rem', 
                      border: '1px solid #ccc', 
                      borderRadius: '4px' 
                    }}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="sponsorContact">Sponsor Contact</label>
                  <input 
                    type="text" 
                    id="sponsorContact" 
                    name="sponsorContact"
                    value={formData.sponsorContact}
                    onChange={handleInputChange}
                    placeholder="Email or Phone" 
                    style={{ 
                      width: '100%', 
                      padding: '0.5rem', 
                      border: '1px solid #ccc', 
                      borderRadius: '4px' 
                    }}
                  />
                </div>
              </div>
            </div>
          )}
          
          {/* Custom Registration Questions */}
          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <label style={{ 
              fontWeight: '600', 
              fontSize: '1.05rem', 
              marginBottom: '0.5rem', 
              display: 'block' 
            }}>
              <i className="fas fa-clipboard-list"></i> Custom Registration Questions
            </label>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              Add custom questions to collect information from participants
            </p>
            
            <div id="customQuestions">
              {customQuestions.map((question, index) => (
                <div 
                  key={question.id} 
                  className="custom-question-item"
                  style={{ 
                    background: '#f8f9fa', 
                    padding: '1.5rem', 
                    borderRadius: '8px', 
                    marginBottom: '1rem', 
                    border: '1px solid var(--border-color)' 
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: '1rem' 
                  }}>
                    <h4 style={{ margin: '0', fontSize: '1rem', color: 'var(--text-primary)' }}>
                      Question {index + 1}
                    </h4>
                    <button 
                      type="button" 
                      className="icon-btn" 
                      onClick={() => removeCustomQuestion(question.id)}
                      style={{ color: 'var(--danger-color)' }}
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                  
                  <div className="form-group">
                    <label>Question Text *</label>
                    <input 
                      type="text" 
                      className="question-text" 
                      value={question.text}
                      onChange={(e) => updateCustomQuestion(question.id, 'text', e.target.value)}
                      placeholder="Enter your question" 
                      required 
                      style={{ 
                        width: '100%', 
                        padding: '0.75rem', 
                        border: '2px solid var(--border-color)', 
                        borderRadius: '8px' 
                      }}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Question Type *</label>
                    <select 
                      className="question-type" 
                      value={question.type}
                      onChange={(e) => handleQuestionTypeChange(question.id, e.target.value)}
                      style={{ 
                        width: '100%', 
                        padding: '0.75rem', 
                        border: '2px solid var(--border-color)', 
                        borderRadius: '8px' 
                      }}
                    >
                      <option value="text">Short Text</option>
                      <option value="textarea">Long Text</option>
                      <option value="select">Multiple Choice (Dropdown)</option>
                      <option value="radio">Multiple Choice (Radio)</option>
                      <option value="checkbox">Checkboxes</option>
                      <option value="number">Number</option>
                      <option value="email">Email</option>
                      <option value="phone">Phone Number</option>
                    </select>
                  </div>
                  
                  {showOptions[question.id] && (
                    <div className="options-container" style={{ display: 'block' }}>
                      <label>Options (one per line) *</label>
                      <textarea 
                        className="question-options" 
                        rows="4" 
                        value={question.options.join('\n')}
                        onChange={(e) => handleOptionsChange(question.id, e.target.value)}
                        placeholder="Option 1\nOption 2\nOption 3" 
                        style={{ 
                          width: '100%', 
                          padding: '0.75rem', 
                          border: '2px solid var(--border-color)', 
                          borderRadius: '8px' 
                        }}
                      />
                    </div>
                  )}
                  
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input 
                        type="checkbox" 
                        className="question-required" 
                        checked={question.required}
                        onChange={(e) => updateCustomQuestion(question.id, 'required', e.target.checked)}
                      />
                      <span>Required</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
            
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={addCustomQuestion}
              style={{ marginTop: '1rem' }}
            >
              <i className="fas fa-plus"></i> Add Question
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegistrationSettings;