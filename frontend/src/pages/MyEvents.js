// src/pages/MyEvents.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import '../styles/style.css';

const MyEvents = () => {
  const navigate = useNavigate();
  const [currentFilter, setCurrentFilter] = useState('upcoming');
  const [myEvents, setMyEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Check authentication
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) {
      navigate('/login');
      return;
    }
    
    setCurrentUser(user);
    loadMyEvents(user);
  }, [navigate]);

  const loadMyEvents = (user) => {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const myEventIds = user.myEvents || [];
    
    if (myEventIds.length === 0) {
      setMyEvents([]);
      setFilteredEvents([]);
      return;
    }
    
    const userEvents = events.filter(event => myEventIds.includes(event.id));
    setMyEvents(userEvents);
    filterEvents(userEvents, currentFilter);
  };

  const filterEvents = (events, filter) => {
    const today = new Date();
    let filtered = events;
    
    if (filter === 'upcoming') {
      filtered = events.filter(event => new Date(event.date) >= today);
    } else if (filter === 'past') {
      filtered = events.filter(event => new Date(event.date) < today);
    }
    
    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return filter === 'past' ? dateB - dateA : dateA - dateB;
    });
    
    setFilteredEvents(filtered);
  };

  const switchEventTab = (filter) => {
    setCurrentFilter(filter);
    filterEvents(myEvents, filter);
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const createMyEventCard = (event) => {
    const eventDate = new Date(event.date);
    const today = new Date();
    const isPast = eventDate < today;
    const daysUntil = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
    
    return (
      <div key={event.id} className="event-list-item" style={{ position: 'relative' }}>
        <img 
          src={event.image} 
          alt={event.title} 
          className="event-list-image" 
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/default-event.jpg';
          }}
        />
        <div className="event-list-content" style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <span className="event-category">{event.category}</span>
              <h3 className="event-list-title">{event.title}</h3>
            </div>
            {!isPast ? (
              <span style={{ 
                background: 'var(--success-color)', 
                color: 'white', 
                padding: '0.3rem 0.8rem', 
                borderRadius: '20px', 
                fontSize: '0.85rem' 
              }}>
                {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
              </span>
            ) : (
              <span style={{ 
                background: 'var(--text-secondary)', 
                color: 'white', 
                padding: '0.3rem 0.8rem', 
                borderRadius: '20px', 
                fontSize: '0.85rem' 
              }}>
                Completed
              </span>
            )}
          </div>
          <div className="event-list-meta" style={{ marginTop: '1rem' }}>
            <div><i className="fas fa-calendar"></i> {formatDate(event.date)}</div>
            <div><i className="fas fa-clock"></i> {formatTime(event.time)} - {formatTime(event.endTime)}</div>
            <div><i className="fas fa-map-marker-alt"></i> {event.venue}</div>
            <div><i className="fas fa-users"></i> {event.club}</div>
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {!isPast ? (
              <>
                <button className="btn btn-primary btn-sm" onClick={() => downloadTicket(event)}>
                  <i className="fas fa-ticket-alt"></i> Download Ticket
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => viewEventDetails(event.id)}>
                  <i className="fas fa-info-circle"></i> View Details
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => cancelEventRSVP(event.id)}>
                  <i className="fas fa-times"></i> Cancel RSVP
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-outline btn-sm" onClick={() => viewEventDetails(event.id)}>
                  <i className="fas fa-info-circle"></i> View Details
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => viewEventGallery(event.id)}>
                  <i className="fas fa-images"></i> View Photos
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  const downloadTicket = (event) => {
    if (!currentUser || !event) return;
    
    // Generate QR code data
    const qrData = `EVENT:${event.id}|USER:${currentUser.id}|NAME:${currentUser.firstName} ${currentUser.lastName}`;
    
    // Create ticket HTML
    const ticketHTML = `
      <!DOCTYPE html>
      <html>
      <head>
          <title>Event Ticket - ${event.title}</title>
          <style>
              body { 
                  font-family: Arial, sans-serif; 
                  padding: 20px;
                  background: #f7fafc;
              }
              .ticket { 
                  max-width: 600px; 
                  margin: 0 auto; 
                  background: white;
                  border: 3px solid #667eea; 
                  border-radius: 16px; 
                  padding: 2rem;
                  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
              }
              .header { 
                  text-align: center; 
                  margin-bottom: 2rem;
                  padding-bottom: 1rem;
                  border-bottom: 2px dashed #667eea;
              }
              .header h1 {
                  color: #667eea;
                  margin-bottom: 0.5rem;
              }
              .qr-code { 
                  text-align: center; 
                  margin: 2rem 0;
                  padding: 1rem;
                  background: #f7fafc;
                  border-radius: 8px;
              }
              .details { 
                  margin: 1.5rem 0;
                  line-height: 2;
              }
              .details div { 
                  display: flex;
                  justify-content: space-between;
                  padding: 0.5rem 0;
                  border-bottom: 1px solid #e2e8f0;
              }
              .details strong {
                  color: #2d3748;
              }
              .footer {
                  text-align: center;
                  margin-top: 2rem;
                  padding-top: 1rem;
                  border-top: 2px dashed #667eea;
                  color: #718096;
                  font-size: 0.9rem;
              }
              @media print {
                  body { background: white; }
                  .ticket { border: 2px solid #667eea; box-shadow: none; }
              }
          </style>
      </head>
      <body>
          <div class="ticket">
              <div class="header">
                  <h1>${event.title}</h1>
                  <p style="color: #718096;">Official Event Ticket</p>
              </div>
              <div class="details">
                  <div><strong>Attendee Name:</strong> <span>${currentUser.firstName} ${currentUser.lastName}</span></div>
                  <div><strong>Student ID:</strong> <span>${currentUser.studentId || 'N/A'}</span></div>
                  <div><strong>Email:</strong> <span>${currentUser.email}</span></div>
                  <div><strong>Event Date:</strong> <span>${formatDate(event.date)}</span></div>
                  <div><strong>Time:</strong> <span>${formatTime(event.time)} - ${formatTime(event.endTime)}</span></div>
                  <div><strong>Venue:</strong> <span>${event.venue}</span></div>
                  <div><strong>Organized by:</strong> <span>${event.club}</span></div>
              </div>
              <div class="qr-code">
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}" alt="QR Code">
                  <p style="margin-top: 1rem; color: #718096;">Scan this QR code at the event entrance</p>
              </div>
              <div class="footer">
                  <p>Please arrive 15 minutes before the event starts</p>
                  <p>Keep this ticket safe and present it at the venue</p>
              </div>
          </div>
          <div style="text-align: center; margin-top: 2rem;">
              <button onclick="window.print()" style="padding: 0.8rem 2rem; background: #667eea; color: white; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer;">
                  Print Ticket
              </button>
          </div>
      </body>
      </html>
    `;
    
    // Open in new window
    const printWindow = window.open('', '_blank');
    printWindow.document.write(ticketHTML);
    printWindow.document.close();
  };

  const viewEventDetails = (eventId) => {
    navigate(`/events?id=${eventId}`);
  };

  const cancelEventRSVP = (eventId) => {
    if (!window.confirm('Are you sure you want to cancel your RSVP for this event?')) return;
    
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);
    
    if (!event) return;
    
    // Update event
    event.registered = Math.max(0, event.registered - 1);
    localStorage.setItem('events', JSON.stringify(events));
    
    // Update user
    const updatedUser = {
      ...currentUser,
      myEvents: currentUser.myEvents.filter(id => id !== eventId)
    };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
    
    // Update users list
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
      users[userIndex].myEvents = updatedUser.myEvents;
      localStorage.setItem('users', JSON.stringify(users));
    }
    
    alert('RSVP cancelled successfully!');
    loadMyEvents(updatedUser);
  };

  const viewEventGallery = (eventId) => {
    navigate(`/gallery?event=${eventId}`);
  };

  return (
    <div className="dashboard-body">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <i className="fas fa-graduation-cap"></i>
          <span>Campus Events</span>
        </div>
        <nav className="sidebar-nav">
          <a href="/dashboard" className="nav-item">
            <i className="fas fa-home"></i>
            <span>Dashboard</span>
          </a>
          <a href="/events" className="nav-item">
            <i className="fas fa-calendar-alt"></i>
            <span>Events</span>
          </a>
          <a href="/my-events" className="nav-item active">
            <i className="fas fa-ticket-alt"></i>
            <span>My Events</span>
          </a>
          <a href="/clubs" className="nav-item">
            <i className="fas fa-users"></i>
            <span>Clubs</span>
          </a>
          <a href="/calendar" className="nav-item">
            <i className="fas fa-calendar"></i>
            <span>Calendar</span>
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Bar */}
        <header className="top-bar">
          <h2>My Events</h2>
          <div className="top-bar-actions">
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/events')}
            >
              <i className="fas fa-search"></i> Browse Events
            </button>
          </div>
        </header>

        {/* My Events Content */}
        <div className="dashboard-content">
          {/* Tabs */}
          <div className="tabs">
            <button 
              className={`tab-btn ${currentFilter === 'upcoming' ? 'active' : ''}`}
              onClick={() => switchEventTab('upcoming')}
            >
              Upcoming
            </button>
            <button 
              className={`tab-btn ${currentFilter === 'past' ? 'active' : ''}`}
              onClick={() => switchEventTab('past')}
            >
              Past Events
            </button>
            <button 
              className={`tab-btn ${currentFilter === 'all' ? 'active' : ''}`}
              onClick={() => switchEventTab('all')}
            >
              All Events
            </button>
          </div>

          {/* Events List */}
          <div id="myEventsList" className="events-list">
            {filteredEvents.length > 0 ? (
              filteredEvents.map(event => createMyEventCard(event))
            ) : myEvents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <i className="fas fa-calendar-times" style={{ fontSize: '4rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}></i>
                <h3>No Events Yet</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>You haven't registered for any events.</p>
                <button className="btn btn-primary" onClick={() => navigate('/events')}>
                  <i className="fas fa-search"></i> Browse Events
                </button>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <i className="fas fa-calendar-times" style={{ fontSize: '4rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}></i>
                <h3>{currentFilter === 'upcoming' ? 'No Upcoming Events' : 'No Past Events'}</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                  {currentFilter === 'upcoming' 
                    ? "You don't have any upcoming events." 
                    : "You haven't attended any past events."}
                </p>
                <button className="btn btn-primary" onClick={() => navigate('/events')}>
                  <i className="fas fa-search"></i> Browse Events
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyEvents;