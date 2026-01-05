import React, { useState, useEffect } from 'react';
import { Modal, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { paymentService } from '../services/paymentService';
import './BakongPayment.css';

const BakongPayment = ({ 
  show, 
  onHide, 
  amount, 
  description, 
  eventId = null, 
  clubId = null,
  onSuccess,
  onError 
}) => {
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [status, setStatus] = useState('initial');
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [statusCheckInterval, setStatusCheckInterval] = useState(null);

  useEffect(() => {
    if (show && amount && description) {
      createPayment();
    }
    
    return () => {
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
      }
    };
  }, [show, amount, description]);

  useEffect(() => {
    if (paymentData && status === 'pending') {
      // Start status checking
      const interval = setInterval(() => {
        checkPaymentStatus();
      }, 5000); // Check every 5 seconds
      
      setStatusCheckInterval(interval);
      
      // Start countdown timer
      const expiryTime = new Date(paymentData.expiry_time);
      const timer = setInterval(() => {
        const now = new Date();
        const diff = expiryTime - now;
        setTimeLeft(Math.max(0, Math.floor(diff / 1000)));
        
        if (diff <= 0) {
          clearInterval(timer);
          setStatus('expired');
          if (statusCheckInterval) {
            clearInterval(statusCheckInterval);
          }
        }
      }, 1000);
      
      return () => {
        clearInterval(timer);
      };
    }
  }, [paymentData, status]);

  const createPayment = async () => {
    setLoading(true);
    setError('');
    setStatus('creating');

    try {
      const result = await paymentService.createBakongPayment({
        amount,
        description,
        event_id: eventId,
        club_id: clubId
      });

      if (result.success) {
        setPaymentData(result.data);
        setStatus('pending');
        setTimeLeft(15 * 60); // 15 minutes in seconds
      } else {
        setError(result.message);
        setStatus('error');
      }
    } catch (err) {
      setError('Failed to create payment. Please try again.');
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async () => {
    if (!paymentData?.transaction_id) return;

    try {
      const result = await paymentService.checkBakongStatus(paymentData.transaction_id);
      
      if (result.success) {
        const paymentStatus = result.data.status;
        
        if (paymentStatus === 'paid') {
          setStatus('paid');
          if (statusCheckInterval) {
            clearInterval(statusCheckInterval);
          }
          setTimeout(() => {
            onSuccess && onSuccess(result.data);
            onHide();
          }, 2000);
        } else if (paymentStatus === 'failed') {
          setStatus('failed');
          if (statusCheckInterval) {
            clearInterval(statusCheckInterval);
          }
        }
      }
    } catch (err) {
      console.error('Status check error:', err);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'creating':
        return <Badge bg="info">Creating Payment...</Badge>;
      case 'pending':
        return <Badge bg="warning">Awaiting Payment</Badge>;
      case 'paid':
        return <Badge bg="success">Payment Successful!</Badge>;
      case 'failed':
        return <Badge bg="danger">Payment Failed</Badge>;
      case 'expired':
        return <Badge bg="secondary">Payment Expired</Badge>;
      case 'error':
        return <Badge bg="danger">Error</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'creating':
        return 'Creating your payment request...';
      case 'pending':
        return 'Please scan the QR code with your BAKONG app to complete payment';
      case 'paid':
        return 'Payment completed successfully! Redirecting...';
      case 'failed':
        return 'Payment failed. Please try again.';
      case 'expired':
        return 'Payment expired. Please create a new payment.';
      case 'error':
        return error || 'An error occurred. Please try again.';
      default:
        return '';
    }
  };

  const handleRetry = () => {
    createPayment();
  };

  const handleClose = () => {
    if (statusCheckInterval) {
      clearInterval(statusCheckInterval);
    }
    onHide();
  };

  return (
    <Modal 
      show={show} 
      onHide={handleClose} 
      centered 
      size="lg"
      backdrop="static"
      className="bakong-payment-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <img 
            src="/img/bakong-logo.png" 
            alt="BAKONG" 
            className="bakong-logo me-2"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          BAKONG Payment
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body className="text-center">
        {getStatusBadge()}
        
        {loading && (
          <div className="text-center py-4">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Creating payment request...</p>
          </div>
        )}

        {!loading && paymentData && (
          <div className="payment-content">
            <div className="payment-details mb-4">
              <h4>{description}</h4>
              <h2 className="text-primary">${parseFloat(amount).toFixed(2)}</h2>
              <p className="text-muted">Transaction ID: {paymentData.transaction_id}</p>
            </div>

            {status === 'pending' && (
              <div className="qr-section">
                <div className="qr-container">
                  {paymentData.qr_code && (
                    <img 
                      src={paymentData.qr_code} 
                      alt="BAKONG QR Code" 
                      className="qr-code"
                    />
                  )}
                </div>
                
                <div className="timer-section mt-3">
                  <div className="countdown">
                    <i className="fas fa-clock"></i>
                    <span className="time-display">{formatTime(timeLeft)}</span>
                  </div>
                  <small className="text-muted">Time remaining</small>
                </div>

                <div className="instructions mt-3">
                  <h5>How to Pay:</h5>
                  <ol className="text-start">
                    <li>Open your BAKONG mobile app</li>
                    <li>Scan the QR code above</li>
                    <li>Confirm the payment details</li>
                    <li>Enter your PIN to complete payment</li>
                  </ol>
                </div>
              </div>
            )}

            {status === 'paid' && (
              <div className="success-section">
                <div className="success-icon">
                  <i className="fas fa-check-circle text-success"></i>
                </div>
                <h4 className="text-success">Payment Successful!</h4>
                <p>Your payment has been confirmed.</p>
              </div>
            )}

            {(status === 'failed' || status === 'expired' || status === 'error') && (
              <div className="error-section">
                <div className="error-icon">
                  <i className="fas fa-exclamation-triangle text-danger"></i>
                </div>
                <h4 className="text-danger">Payment {status === 'expired' ? 'Expired' : 'Failed'}</h4>
                <p>{getStatusMessage()}</p>
                <Button variant="primary" onClick={handleRetry} className="mt-3">
                  <i className="fas fa-redo me-2"></i>
                  Try Again
                </Button>
              </div>
            )}
          </div>
        )}

        {!loading && !paymentData && status !== 'creating' && (
          <div className="error-section">
            <div className="error-icon">
              <i className="fas fa-exclamation-triangle text-danger"></i>
            </div>
            <h4 className="text-danger">Payment Error</h4>
            <p>{getStatusMessage()}</p>
            <Button variant="primary" onClick={handleRetry} className="mt-3">
              <i className="fas fa-redo me-2"></i>
              Try Again
            </Button>
          </div>
        )}
      </Modal.Body>
      
      <Modal.Footer>
        <div className="status-message w-100 text-center">
          <p className="mb-0">{getStatusMessage()}</p>
        </div>
        {status !== 'paid' && (
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default BakongPayment;
