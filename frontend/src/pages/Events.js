// src/pages/Events.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import EventCard from '../components/Events/EventCard';
import EventModal from '../components/Events/EventModal';
import RegisterConfirmModal from '../components/Events/RegisterConfirmModal';
import PaymentModal from '../components/Events/PaymentModal';
import { 
  getFromLocalStorage, 
  formatDate, 
  formatTime, 
  getEventStatus,
  getCurrentUser,
  getStatusColor,
  getStatusText,
  getPriceDisplay,
  getPriceClass 
} from '../utils/helpers';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [eventToRegister, setEventToRegister] = useState(null);
  const [filters, setFilters] = useState({
    category: 'all',
    date: 'all',
    status: 'all',
    search: ''
  });
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    loadEvents();
    const currentUser = getCurrentUser();
    setUser(currentUser);
  }, []);
  
  useEffect(() => {
    applyFilters();
  }, [filters, events]);
  
  const loadEvents = () => {
    const eventsData = getFromLocalStorage('events') || [];
    setEvents(eventsData);
    setFilteredEvents(eventsData);
  };
  
  const applyFilters = () => {
    let filtered = [...events];
    
    // Category filter
    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(event => event.category === filters.category);
    }
    
    // Date filter
    if (filters.date && filters.date !== 'all') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      filtered = filtered.filter(event => {
        const eventDate = new Date(event.date);
        eventDate.setHours(0, 0, 0, 0);
        
        switch(filters.date) {
          case 'today':
            return eventDate.getTime() === today.getTime();
          case 'week':
            const weekLater = new Date(today);
            weekLater.setDate(weekLater.getDate() + 7);
            return eventDate >= today && eventDate <= weekLater;
          case 'month':
            const monthLater = new Date(today);
            monthLater.setMonth(monthLater.getMonth() + 1);
            return eventDate >= today && eventDate <= monthLater;
          default:
            return true;
        }
      });
    }
    
    // Status filter
    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(event => getEventStatus(event) === filters.status);
    }
    
    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(event => 
        event.title.toLowerCase().includes(searchTerm) ||
        (event.description && event.description.toLowerCase().includes(searchTerm)) ||
        (event.club && event.club.toLowerCase().includes(searchTerm))
      );
    }
    
    setFilteredEvents(filtered);
  };
  
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const resetFilters = () => {
    setFilters({
      category: 'all',
      date: 'all',
      status: 'all',
      search: ''
    });
  };
  
  const handleEventClick = (event) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  };
  
  const handleRegisterClick = (event) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    
    if (event.registered >= event.capacity) {
      alert('Sorry, this event is full!');
      return;
    }
    
    setEventToRegister(event);
    
    // Handle different ticket types
    if (event.ticketType === 'paid' || event.ticketType === 'donation') {
      setShowPaymentModal(true);
    } else {
      setShowRegisterModal(true);
    }
  };
  
  const confirmRegistration = () => {
    if (!eventToRegister) return;
    
    // Update event registration count
    const updatedEvents = events.map(event => {
      if (event.id === eventToRegister.id) {
        return { ...event, registered: event.registered + 1 };
      }
      return event;
    });
    
    // Update user's events
    if (user) {
      const updatedUser = {
        ...user,
        myEvents: [...(user.myEvents || []), eventToRegister.id]
      };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      
      // Update users list
      const users = getFromLocalStorage('users') || [];
      const userIndex = users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex] = updatedUser;
        localStorage.setItem('users', JSON.stringify(users));
      }
    }
    
    setEvents(updatedEvents);
    localStorage.setItem('events', JSON.stringify(updatedEvents));
    
    setShowRegisterModal(false);
    setShowEventModal(false);
    
    // Redirect to confirmation page (you might want to create this)
    window.location.href = `/dashboard?registered=${eventToRegister.id}`;
  };
  
  const cancelRSVP = (eventId) => {
    if (!window.confirm('Are you sure you want to cancel your RSVP?')) return;
    
    const updatedEvents = events.map(event => {
      if (event.id === eventId) {
        return { ...event, registered: event.registered - 1 };
      }
      return event;
    });
    
    // Update user
    if (user) {
      const updatedUser = {
        ...user,
        myEvents: user.myEvents.filter(id => id !== eventId)
      };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      
      // Update users list
      const users = getFromLocalStorage('users') || [];
      const userIndex = users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex] = updatedUser;
        localStorage.setItem('users', JSON.stringify(users));
      }
    }
    
    setEvents(updatedEvents);
    localStorage.setItem('events', JSON.stringify(updatedEvents));
    
    alert('RSVP cancelled successfully!');
    setSelectedEvent(updatedEvents.find(e => e.id === eventId));
  };
  
  const downloadTicket = (eventId) => {
    const event = events.find(e => e.id === eventId);
    if (!event || !user) return;
    
    // Generate QR code data
    const qrData = `EVENT:${event.id}|USER:${user.id}|NAME:${user.firstName} ${user.lastName}`;
    
    // Open ticket in new window for printing
    const ticketWindow = window.open('', '_blank');
    ticketWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
          <title>Event Ticket - ${event.title}</title>
          <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .ticket { max-width: 600px; margin: 0 auto; border: 2px solid #667eea; border-radius: 12px; padding: 2rem; }
              .header { text-align: center; margin-bottom: 2rem; }
              .qr-code { text-align: center; margin: 2rem 0; }
              .details { margin: 1rem 0; }
              .details div { margin: 0.5rem 0; }
          </style>
      </head>
      <body>
          <div class="ticket">
              <div class="header">
                  <h1>${event.title}</h1>
                  <p>Event Ticket</p>
              </div>
              <div class="details">
                  <div><strong>Name:</strong> ${user.firstName} ${user.lastName}</div>
                  <div><strong>Student ID:</strong> ${user.studentId || 'N/A'}</div>
                  <div><strong>Date:</strong> ${formatDate(event.date)}</div>
                  <div><strong>Time:</strong> ${formatTime(event.time)}</div>
                  <div><strong>Venue:</strong> ${event.venue}</div>
              </div>
              <div class="qr-code">
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}" alt="QR Code">
                  <p>Scan this QR code at the event entrance</p>
              </div>
          </div>
      </body>
      </html>
    `);
    ticketWindow.document.close();
  };
  
  return (
    <>
      {/* Hero Section */}
      <section className="page-hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <p className="hero-breadcrumb">Discover Events</p>
          <h1 className="hero-title">Campus <span>Events</span></h1>
        </div>
      </section>
      
      {/* Events Section */}
      <section className="events-page" style={{ padding: '0 2rem 4rem' }}>
        <div className="container">
          <div className="content-box">
            <div className="page-header">
              <h2>All Events</h2>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <Link to="/calendar" className="btn btn-outline">
                  <i className="fas fa-calendar-alt"></i> Calendar
                </Link>
                <Link to="/gallery" className="btn btn-outline">
                  <i className="fas fa-images"></i> Gallery
                </Link>
              </div>
            </div>
            
            {/* Filters */}
            <div className="filters-bar">
              <div className="filter-group">
                <label>Category:</label>
                <select 
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="all">All Categories</option>
                  <option value="academic">Academic</option>
                  <option value="sports">Sports</option>
                  <option value="music">Music</option>
                  <option value="arts">Arts & Culture</option>
                  <option value="technology">Technology</option>
                  <option value="social">Social</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Date:</label>
                <select 
                  value={filters.date}
                  onChange={(e) => handleFilterChange('date', e.target.value)}
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Status:</label>
                <select 
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="available">Available</option>
                  <option value="filling">Filling Fast</option>
                  <option value="soldout">Sold Out</option>
                </select>
              </div>
              <div className="filter-group">
                <input
                  type="text"
                  placeholder="Search events..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  style={{ padding: '0.5rem 1rem', borderRadius: '4px', border: '1px solid #ddd' }}
                />
              </div>
              <button className="btn btn-outline" onClick={resetFilters}>
                <i className="fas fa-redo"></i> Reset
              </button>
              
              {/* Create Button for Organizers */}
              {user?.role === 'organizer' && (
                <div className="filter-create-dropdown" style={{ position: 'relative' }}>
                  <button className="btn-icon-create" title="Create">
                    <i className="fas fa-plus-circle"></i>
                  </button>
                  <div className="filter-create-menu">
                    <Link to="/create-event" className="filter-dropdown-item">
                      <i className="fas fa-calendar-plus"></i> Create Event
                    </Link>
                    <Link to="/proposals" className="filter-dropdown-item">
                      <i className="fas fa-lightbulb"></i> Proposal
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Events Grid */}
          <div className="events-grid-full">
            {filteredEvents.length === 0 ? (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No events found.
              </p>
            ) : (
              filteredEvents.map(event => (
                <div key={event.id} className="event-card" onClick={() => handleEventClick(event)}>
                  <img src={event.image || '/img/events/default.jpg'} alt={event.title} className="event-image" />
                  <div className="event-content">
                    <span className="event-category">{event.category}</span>
                    <h3 className="event-title">{event.title}</h3>
                    <div className="event-meta">
                      <div><i className="fas fa-calendar"></i> {formatDate(event.date)}</div>
                      <div><i className="fas fa-clock"></i> {formatTime(event.time)}</div>
                      <div><i className="fas fa-map-marker-alt"></i> {event.venue}</div>
                      <div><i className="fas fa-users"></i> {event.club}</div>
                    </div>
                    <div className="event-footer">
                      <span className={`event-capacity ${getStatusColor(getEventStatus(event))}`}>
                        {event.registered}/{event.capacity} - {getStatusText(getEventStatus(event))}
                      </span>
                      <span className={`event-price ${getPriceClass(event.ticketType)}`}>
                        {getPriceDisplay(event)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
      
      {/* Floating Action Button for Organizers */}
      {user?.role === 'organizer' && (
        <div className="fab-container">
          <button className="fab-main">
            <i className="fas fa-plus"></i>
          </button>
          <div className="fab-menu">
            <button className="fab-option" onClick={() => window.location.href = '/create-event'}>
              <i className="fas fa-calendar-plus"></i>
              <span>Create Event</span>
            </button>
            <button className="fab-option" onClick={() => window.location.href = '/proposals'}>
              <i className="fas fa-users"></i>
              <span>Propose Club</span>
            </button>
          </div>
        </div>
      )}
      
      {/* Modals */}
      {selectedEvent && (
        <>
          <EventModal
            event={selectedEvent}
            isOpen={showEventModal}
            onClose={() => setShowEventModal(false)}
            user={user}
            onRegister={() => handleRegisterClick(selectedEvent)}
            onCancelRSVP={() => cancelRSVP(selectedEvent.id)}
            onDownloadTicket={() => downloadTicket(selectedEvent.id)}
          />
          
          <RegisterConfirmModal
            isOpen={showRegisterModal}
            onClose={() => setShowRegisterModal(false)}
            event={selectedEvent}
            onConfirm={confirmRegistration}
          />
          
          <PaymentModal
            isOpen={showPaymentModal}
            onClose={() => setShowPaymentModal(false)}
            event={selectedEvent}
            user={user}
            onPaymentSubmit={() => {
              setShowPaymentModal(false);
              confirmRegistration();
            }}
          />
        </>
      )}
    </>
  );
};

export default Events;