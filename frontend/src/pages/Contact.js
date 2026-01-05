// src/pages/Contact.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout/Layout';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API call
    try {
      // In a real app, you would send this to your backend
      // const response = await fetch('/api/contact', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData)
      // });
      
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate delay
      
      // Show success message
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
      
      // Reset success message after 5 seconds
      setTimeout(() => {
        setSubmitted(false);
      }, 5000);
      
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <section className="contact-page" style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <div className="page-header" style={{ textAlign: 'center' }}>
            <i className="fas fa-envelope" style={{ fontSize: '3rem', color: 'var(--primary-color)', marginBottom: '1rem' }}></i>
            <h1>Contact Us</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>We'd love to hear from you</p>
          </div>

          {submitted && (
            <div style={{
              background: '#ecfdf5',
              border: '1px solid #10b981',
              color: '#065f46',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '2rem',
              textAlign: 'center'
            }}>
              <i className="fas fa-check-circle" style={{ marginRight: '0.5rem' }}></i>
              Thank you for your message! We will get back to you soon.
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem', marginTop: '3rem' }}>
            
            {/* For mobile: Stack items */}
            <div style={{ order: 2 }}>
              <h2 style={{ marginBottom: '1.5rem' }}>Send us a message</h2>
              <form 
                id="contactForm" 
                onSubmit={handleSubmit}
                style={{ 
                  background: 'white', 
                  padding: '2rem', 
                  borderRadius: '12px', 
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
                }}
              >
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    style={{ 
                      width: '100%', 
                      padding: '0.75rem', 
                      border: '2px solid var(--border-color)', 
                      borderRadius: '8px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    style={{ 
                      width: '100%', 
                      padding: '0.75rem', 
                      border: '2px solid var(--border-color)', 
                      borderRadius: '8px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="subject">Subject *</label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    style={{ 
                      width: '100%', 
                      padding: '0.75rem', 
                      border: '2px solid var(--border-color)', 
                      borderRadius: '8px',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="technical">Technical Support</option>
                    <option value="event">Event Question</option>
                    <option value="club">Club Question</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="message">Message *</label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    placeholder="Tell us how we can help..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    style={{ 
                      width: '100%', 
                      padding: '0.75rem', 
                      border: '2px solid var(--border-color)', 
                      borderRadius: '8px', 
                      resize: 'vertical',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary btn-block"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </form>
            </div>

            {/* Contact Information */}
            <div style={{ order: 1 }}>
              <h2 style={{ marginBottom: '1.5rem' }}>Get in touch</h2>
              
              <div style={{ 
                background: 'white', 
                padding: '2rem', 
                borderRadius: '12px', 
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)', 
                marginBottom: '2rem' 
              }}>
                <div style={{ display: 'flex', alignItems: 'start', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ 
                    width: '40px', 
                    height: '40px', 
                    background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', 
                    borderRadius: '8px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    color: 'white', 
                    flexShrink: 0 
                  }}>
                    <i className="fas fa-map-marker-alt"></i>
                  </div>
                  <div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Address</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      123 University Avenue<br />
                      Campus Building, Room 456<br />
                      City, State 12345
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'start', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ 
                    width: '40px', 
                    height: '40px', 
                    background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', 
                    borderRadius: '8px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    color: 'white', 
                    flexShrink: 0 
                  }}>
                    <i className="fas fa-phone"></i>
                  </div>
                  <div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Phone</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      +1 (555) 123-4567<br />
                      Mon-Fri: 9:00 AM - 5:00 PM
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
                  <div style={{ 
                    width: '40px', 
                    height: '40px', 
                    background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', 
                    borderRadius: '8px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    color: 'white', 
                    flexShrink: 0 
                  }}>
                    <i className="fas fa-envelope"></i>
                  </div>
                  <div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Email</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      support@cluborax.edu<br />
                      info@cluborax.edu
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ 
                background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', 
                padding: '2rem', 
                borderRadius: '12px', 
                color: 'white' 
              }}>
                <h3 style={{ marginBottom: '1rem' }}>Office Hours</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Monday - Friday:</span>
                  <span style={{ fontWeight: '600' }}>9:00 AM - 5:00 PM</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Saturday:</span>
                  <span style={{ fontWeight: '600' }}>10:00 AM - 2:00 PM</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Sunday:</span>
                  <span style={{ fontWeight: '600' }}>Closed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;