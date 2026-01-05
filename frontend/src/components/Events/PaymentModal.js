// src/components/PaymentModal.jsx
import React, { useState } from 'react';
import { formatDate, formatTime } from '../../utils/helpers';

const PaymentModal = ({ isOpen, onClose, event, user, onPaymentSubmit }) => {
  const [paymentProof, setPaymentProof] = useState(null);
  const [donationAmount, setDonationAmount] = useState('');
  
  if (!isOpen || !event) return null;
  
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPaymentProof(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleDonationChange = (amount) => {
    setDonationAmount(amount);
  };
  
  const handleSubmit = () => {
    if (event.ticketType === 'paid' && !paymentProof) {
      alert('Please upload your transaction proof!');
      return;
    }
    
    if (event.ticketType === 'donation' && (!donationAmount || donationAmount <= 0)) {
      alert('Please enter a valid donation amount!');
      return;
    }
    
    // Save payment/donation record
    const payment = {
      id: Date.now(),
      eventId: event.id,
      userId: user.id,
      userName: `${user.firstName} ${user.lastName}`,
      userEmail: user.email,
      amount: event.ticketType === 'paid' ? event.ticketPrice : donationAmount,
      proofImage: paymentProof,
      status: 'pending_verification',
      submittedDate: new Date().toISOString()
    };
    
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    payments.push(payment);
    localStorage.setItem('payments', JSON.stringify(payments));
    
    onPaymentSubmit();
    alert('Payment submitted successfully! Your registration is pending verification.');
  };
  
  if (event.ticketType === 'donation') {
    return (
      <div className={`modal ${isOpen ? 'show' : ''}`} onClick={(e) => {
        if (e.target.className === 'modal') {
          onClose();
        }
      }}>
        <div className="modal-content" style={{ maxWidth: '600px' }}>
          <span className="close" onClick={onClose}>&times;</span>
          <div id="paymentContent">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h3><i className="fas fa-hand-holding-heart"></i> Donation Registration</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Choose your donation amount to support this event</p>
            </div>
            
            <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
              <h4 style={{ margin: '0 0 1rem 0' }}>{event.title}</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
                <div><strong>Date:</strong> {formatDate(event.date)}</div>
                <div><strong>Time:</strong> {formatTime(event.time)}</div>
                <div><strong>Venue:</strong> {event.venue}</div>
                <div><strong>Type:</strong> <span style={{ color: 'var(--warning-color)' }}>Donation-Based</span></div>
              </div>
            </div>
            
            <div style={{ background: '#fff3e0', border: '1px solid #ff9800', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
              <h5 style={{ margin: '0 0 1rem 0', color: '#e65100' }}>
                <i className="fas fa-hand-holding-heart"></i> Choose Your Donation
              </h5>
              {event.suggestedDonation && (
                <p style={{ margin: '0 0 1rem 0', color: '#bf360c' }}>
                  Suggested donation: <strong style={{ color: '#e65100' }}>${event.suggestedDonation}</strong>
                </p>
              )}
              <div className="form-group">
                <label htmlFor="donationAmount">Donation Amount (USD) *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => handleDonationChange(5)}>$5</button>
                  <button type="button" className="btn btn-outline" onClick={() => handleDonationChange(10)}>$10</button>
                  <button type="button" className="btn btn-outline" onClick={() => handleDonationChange(20)}>$20</button>
                </div>
                <input 
                  type="number" 
                  id="donationAmount" 
                  placeholder="Enter amount" 
                  min="1" 
                  step="0.01" 
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', border: '2px solid #ff9800', borderRadius: '8px' }}
                />
              </div>
              <p style={{ fontSize: '0.85rem', color: '#bf360c', marginTop: '1rem' }}>
                Your donation helps make this event possible. Thank you for your support!
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button className="btn btn-outline" onClick={onClose}>
                <i className="fas fa-times"></i> Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                <i className="fas fa-heart"></i> Register & Donate
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`modal ${isOpen ? 'show' : ''}`} onClick={(e) => {
      if (e.target.className === 'modal') {
        onClose();
      }
    }}>
      <div className="modal-content" style={{ maxWidth: '600px' }}>
        <span className="close" onClick={onClose}>&times;</span>
        <div id="paymentContent">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h3><i className="fas fa-credit-card"></i> Event Payment</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Complete your registration by paying for this event</p>
          </div>
          
          <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            <h4 style={{ margin: '0 0 1rem 0' }}>{event.title}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
              <div><strong>Date:</strong> {formatDate(event.date)}</div>
              <div><strong>Time:</strong> {formatTime(event.time)}</div>
              <div><strong>Venue:</strong> {event.venue}</div>
              <div><strong>Price:</strong> <span style={{ color: 'var(--success-color)', fontSize: '1.1rem' }}>${event.ticketPrice}</span></div>
            </div>
          </div>
          
          <div style={{ background: '#e3f2fd', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            <h5 style={{ margin: '0 0 1rem 0', color: '#1976d2' }}>
              <i className="fas fa-qrcode"></i> Payment Instructions
            </h5>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <strong>Account Name:</strong> {event.organizerName || 'N/A'}
              </div>
              <div>
                <strong>Phone Number:</strong> {event.organizerPhone || 'N/A'}
              </div>
            </div>
            {event.khqrImage ? (
              <div style={{ textAlign: 'center' }}>
                <strong>Scan KHQR Code:</strong>
                <img src={event.khqrImage} alt="KHQR Code" style={{ maxWidth: '200px', margin: '0.5rem auto', display: 'block', border: '1px solid #ddd', borderRadius: '4px' }} />
              </div>
            ) : <p style={{ color: '#666' }}>KHQR code not available</p>}
            <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '1rem' }}>
              Please transfer <strong>${event.ticketPrice}</strong> to the above account and upload the transaction proof below.
            </p>
          </div>
          
          <div className="form-group">
            <label htmlFor="paymentProof">Upload Transaction Proof *</label>
            <div className="file-upload-area" onClick={() => document.getElementById('paymentProof').click()}>
              <i className="fas fa-receipt"></i>
              <p>Upload your transaction screenshot</p>
              <input type="file" id="paymentProof" accept="image/*" hidden onChange={handleFileUpload} />
              <button type="button" className="btn btn-outline">
                Choose File
              </button>
            </div>
            {paymentProof && (
              <div className="image-preview">
                <img src={paymentProof} alt="Payment Proof" style={{ maxWidth: '200px', borderRadius: '4px' }} />
              </div>
            )}
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button className="btn btn-outline" onClick={onClose}>
              <i className="fas fa-times"></i> Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              <i className="fas fa-check"></i> Submit Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;