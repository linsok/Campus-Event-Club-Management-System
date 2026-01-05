// src/pages/RegistrationConfirmed.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import RegistrationConfirmation from '../components/Events/RegistrationConfirmation';
import Layout from '../components/Layout/Layout';

const RegistrationConfirmed = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        // Get event data from localStorage or API
        const events = JSON.parse(localStorage.getItem('events')) || [];
        const eventData = events.find(e => e.id === parseInt(eventId));
        
        if (!eventData) {
          setError('Event not found');
          setLoading(false);
          return;
        }

        setEvent(eventData);
      } catch (err) {
        console.error('Error fetching event:', err);
        setError('Failed to load event details');
      } finally {
        setLoading(false);
      }
    };

    if (eventId) {
      fetchEventData();
    }
  }, [eventId]);

  if (loading) {
    return (
      <Layout>
        <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
          <section style={{ padding: '1.5rem 2rem 2.5rem' }}>
            <div className="container">
              <div className="card" style={{ maxWidth: '900px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--primary-color)' }}></i>
                  <p>Loading registration details...</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </Layout>
    );
  }

  if (error || !event) {
    return (
      <Layout>
        <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
          <section style={{ padding: '1.5rem 2rem 2.5rem' }}>
            <div className="container">
              <div className="card" style={{ maxWidth: '900px', margin: '0 auto' }}>
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                  <i className="fas fa-exclamation-circle" style={{ fontSize: '3rem', color: 'var(--error-color)', marginBottom: '1rem' }}></i>
                  <h2>Event Not Found</h2>
                  <p style={{ marginBottom: '1.5rem' }}>The event you're looking for doesn't exist or has been removed.</p>
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link to="/events" className="btn btn-primary">
                      <i className="fas fa-calendar-alt"></i> Browse Events
                    </Link>
                    <Link to="/my-events" className="btn btn-outline">
                      <i className="fas fa-ticket-alt"></i> My Events
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <RegistrationConfirmation event={event} />
    </Layout>
  );
};

export default RegistrationConfirmed;