// src/pages/Calendar.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../hooks/useAuth';
import { toast } from '../utils/helpers';
import EventModal from '../components/Calendar/EventModal';
import '../styles/style.css';

const Calendar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentView, setCurrentView] = useState('month');
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarContent, setSidebarContent] = useState(null);

  // Load events on mount
  useEffect(() => {
    loadEvents();
  }, []);

  // Load events from localStorage
  const loadEvents = () => {
    const stored = localStorage.getItem('events');
    if (stored) {
      setEvents(JSON.parse(stored));
    } else {
      // Generate sample events if none exist
      const sampleEvents = generateSampleEvents();
      localStorage.setItem('events', JSON.stringify(sampleEvents));
      setEvents(sampleEvents);
    }
  };

  const saveEvents = (updatedEvents) => {
    localStorage.setItem('events', JSON.stringify(updatedEvents));
    setEvents(updatedEvents);
  };

  const generateSampleEvents = () => {
    const today = new Date();
    const sampleEvents = [
      {
        id: 1,
        title: 'Tech Innovation Summit',
        description: 'Annual technology conference featuring industry leaders and workshops.',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7).toISOString().split('T')[0],
        time: '14:00',
        endTime: '18:00',
        venue: 'Main Auditorium',
        club: 'Tech Club',
        category: 'Technology',
        image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        capacity: 200,
        registered: 185,
        tags: ['Technology', 'Workshop', 'Networking']
      },
      {
        id: 2,
        title: 'Music Festival',
        description: 'Annual campus music festival featuring student bands.',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14).toISOString().split('T')[0],
        time: '16:00',
        endTime: '22:00',
        venue: 'Sports Ground',
        club: 'Music Society',
        category: 'Music',
        image: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800',
        capacity: 500,
        registered: 450,
        tags: ['Music', 'Concert', 'Entertainment']
      },
      {
        id: 3,
        title: 'Sports Day',
        description: 'Campus sports competition with various events.',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 21).toISOString().split('T')[0],
        time: '09:00',
        endTime: '17:00',
        venue: 'Sports Complex',
        club: 'Sports Club',
        category: 'Sports',
        image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
        capacity: 300,
        registered: 210,
        tags: ['Sports', 'Competition', 'Fitness']
      },
      {
        id: 4,
        title: 'Art Exhibition',
        description: 'Student art showcase featuring various art forms.',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3).toISOString().split('T')[0],
        time: '11:00',
        endTime: '16:00',
        venue: 'Arts Center',
        club: 'Arts Club',
        category: 'Arts',
        image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
        capacity: 150,
        registered: 120,
        tags: ['Art', 'Exhibition', 'Culture']
      }
    ];
    return sampleEvents;
  };

  // Format functions
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatShortDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getMonthName = () => {
    return currentDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  };

  const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const isToday = (year, month, day) => {
    const today = new Date();
    return today.getFullYear() === year && 
           today.getMonth() === month && 
           today.getDate() === day;
  };

  const getEventStatus = (event) => {
    const percentage = (event.registered / event.capacity) * 100;
    if (percentage >= 100) return { status: 'Sold Out', color: 'var(--danger-color)' };
    if (percentage >= 80) return { status: 'Filling Fast', color: 'var(--warning-color)' };
    return { status: 'Available', color: 'var(--success-color)' };
  };

  // Navigation functions
  const previousMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  const nextMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // View switching
  const switchView = (view) => {
    setCurrentView(view);
  };

  // Event handlers
  const handleSelectDate = (dateStr) => {
    if (!dateStr) return;
    
    const dayEvents = events.filter(event => event.date === dateStr);
    setSelectedDate(dateStr);
    
    if (dayEvents.length === 0) {
      setSidebarContent(
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <i className="fas fa-calendar-times" style={{ fontSize: '3rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}></i>
          <h4 style={{ marginBottom: '0.5rem' }}>No Events</h4>
          <p style={{ color: 'var(--text-secondary)' }}>No events scheduled for {formatDate(dateStr)}</p>
        </div>
      );
    } else {
      setSidebarContent(
        <div>
          <h4 style={{ marginBottom: '1rem' }}>{formatDate(dateStr)}</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {dayEvents.map(event => (
              <div 
                key={event.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '1rem',
                  cursor: 'pointer'
                }}
                onClick={() => handleShowEvent(event.id)}
              >
                <h5 style={{ marginBottom: '0.5rem' }}>{event.title}</h5>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <i className="fas fa-clock"></i> {formatTime(event.time)}<br />
                  <i className="fas fa-map-marker-alt"></i> {event.venue}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    setSidebarOpen(true);
  };

  const handleShowEvent = (eventId) => {
    const event = events.find(e => e.id === eventId);
    if (event) {
      setSelectedEvent(event);
      setIsEventModalOpen(true);
      setSidebarOpen(false);
    }
  };

  const handleRegister = (eventId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const updatedEvents = events.map(event => {
      if (event.id === eventId && event.registered < event.capacity) {
        return { ...event, registered: event.registered + 1 };
      }
      return event;
    });

    saveEvents(updatedEvents);
    
    // Update user's myEvents
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (!currentUser.myEvents) currentUser.myEvents = [];
    if (!currentUser.myEvents.includes(eventId)) {
      currentUser.myEvents.push(eventId);
    }
    
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
      users[userIndex].myEvents = currentUser.myEvents;
      localStorage.setItem('users', JSON.stringify(users));
    }
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    toast('Successfully registered for the event!', 'success');
    setIsEventModalOpen(false);
  };

  const handleCancelRSVP = (eventId) => {
    if (!window.confirm('Are you sure you want to cancel your RSVP?')) return;

    const updatedEvents = events.map(event => {
      if (event.id === eventId) {
        return { ...event, registered: event.registered - 1 };
      }
      return event;
    });

    saveEvents(updatedEvents);
    
    // Update user's myEvents
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.myEvents) {
      currentUser.myEvents = currentUser.myEvents.filter(id => id !== eventId);
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    
    toast('RSVP cancelled successfully!', 'info');
    setIsEventModalOpen(false);
  };

  const handleDownloadTicket = (eventId) => {
    const event = events.find(e => e.id === eventId);
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (!event || !currentUser) return;
    
    const qrData = `EVENT:${event.id}|USER:${currentUser.id}|NAME:${currentUser.firstName} ${currentUser.lastName}`;
    
    const ticketHTML = `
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
                  <div><strong>Name:</strong> ${currentUser.firstName} ${currentUser.lastName}</div>
                  <div><strong>Student ID:</strong> ${currentUser.studentId || 'N/A'}</div>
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
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(ticketHTML);
    printWindow.document.close();
  };

  // Render functions for different views
  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    
    const firstDayIndex = firstDay.getDay();
    const lastDayDate = lastDay.getDate();
    const prevLastDayDate = prevLastDay.getDate();
    
    let days = [];
    
    // Previous month days
    for (let i = firstDayIndex; i > 0; i--) {
      days.push({
        date: prevLastDayDate - i + 1,
        isCurrentMonth: false,
        events: []
      });
    }
    
    // Current month days
    for (let i = 1; i <= lastDayDate; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayEvents = events.filter(event => event.date === dateStr);
      
      days.push({
        date: i,
        isCurrentMonth: true,
        isToday: isToday(year, month, i),
        events: dayEvents,
        dateStr: dateStr
      });
    }
    
    // Next month days
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: i,
        isCurrentMonth: false,
        events: []
      });
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <div className="calendar-view">
        <div className="calendar-grid">
          <div className="calendar-header">
            {dayNames.map(day => (
              <div key={day} className="calendar-day-name">{day}</div>
            ))}
          </div>
          <div className="calendar-body">
            {days.map((day, index) => {
              const classes = ['calendar-day'];
              if (!day.isCurrentMonth) classes.push('other-month');
              if (day.isToday) classes.push('today');
              
              return (
                <div 
                  key={index}
                  className={classes.join(' ')}
                  onClick={() => day.dateStr && handleSelectDate(day.dateStr)}
                >
                  <div className="day-number">{day.date}</div>
                  <div className="day-events">
                    {day.events.slice(0, 3).map(event => (
                      <div 
                        key={event.id}
                        className="day-event"
                        title={event.title}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShowEvent(event.id);
                        }}
                      >
                        {event.title}
                      </div>
                    ))}
                    {day.events.length > 3 && (
                      <div className="day-event">+{day.events.length - 3} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const startOfWeek = getStartOfWeek(currentDate);
    
    return (
      <div className="calendar-view" style={{ display: currentView === 'week' ? 'block' : 'none' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(7, 1fr)', 
          gap: '1px', 
          background: 'var(--border-color)' 
        }}>
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date(startOfWeek);
            date.setDate(date.getDate() + i);
            
            const dateStr = date.toISOString().split('T')[0];
            const dayEvents = events.filter(event => event.date === dateStr);
            
            return (
              <div key={i} style={{ 
                background: 'white', 
                padding: '1rem', 
                minHeight: '400px',
                borderLeft: i === 0 ? 'none' : '1px solid var(--border-color)'
              }}>
                <h4 style={{ 
                  marginBottom: '1rem', 
                  textAlign: 'center',
                  color: date.getDay() === 0 ? 'var(--danger-color)' : 
                         date.getDay() === 6 ? 'var(--primary-color)' : 'var(--text-primary)'
                }}>
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}<br />
                  {date.getDate()}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {dayEvents.map(event => (
                    <div 
                      key={event.id}
                      style={{ 
                        background: 'var(--primary-color)', 
                        color: 'white', 
                        padding: '0.5rem', 
                        borderRadius: '4px', 
                        fontSize: '0.85rem', 
                        cursor: 'pointer' 
                      }}
                      onClick={() => handleShowEvent(event.id)}
                    >
                      <strong>{formatTime(event.time)}</strong><br />
                      {event.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderListView = () => {
    const today = new Date();
    const groupedEvents = {};
    
    events.forEach(event => {
      const eventDate = new Date(event.date);
      if (eventDate >= today) {
        if (!groupedEvents[event.date]) {
          groupedEvents[event.date] = [];
        }
        groupedEvents[event.date].push(event);
      }
    });
    
    const sortedDates = Object.keys(groupedEvents).sort();
    
    if (sortedDates.length === 0) {
      return (
        <div className="calendar-view" style={{ display: currentView === 'list' ? 'block' : 'none' }}>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
            No upcoming events.
          </p>
        </div>
      );
    }
    
    return (
      <div className="calendar-view" style={{ display: currentView === 'list' ? 'block' : 'none' }}>
        <div className="events-list-view">
          {sortedDates.map(date => (
            <div key={date} style={{ marginBottom: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>
                {formatDate(date)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {groupedEvents[date].map(event => (
                  <div 
                    key={event.id}
                    className="event-list-item"
                    onClick={() => handleShowEvent(event.id)}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      padding: '1rem',
                      background: 'white',
                      borderRadius: '8px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      cursor: 'pointer',
                      transition: 'transform 0.2s ease'
                    }}
                  >
                    <img 
                      src={event.image} 
                      alt={event.title}
                      style={{
                        width: '100px',
                        height: '100px',
                        objectFit: 'cover',
                        borderRadius: '6px'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ 
                        margin: '0 0 0.5rem 0',
                        fontSize: '1.1rem',
                        color: 'var(--text-primary)'
                      }}>
                        {event.title}
                      </h4>
                      <div style={{ 
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        color: 'var(--text-secondary)',
                        fontSize: '0.9rem'
                      }}>
                        <div>
                          <i className="fas fa-clock" style={{ marginRight: '0.25rem' }}></i>
                          {formatTime(event.time)}
                        </div>
                        <div>
                          <i className="fas fa-map-marker-alt" style={{ marginRight: '0.25rem' }}></i>
                          {event.venue}
                        </div>
                        <div>
                          <i className="fas fa-users" style={{ marginRight: '0.25rem' }}></i>
                          {event.club}
                        </div>
                      </div>
                      <div style={{ 
                        marginTop: '0.5rem',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.25rem'
                      }}>
                        {event.tags && event.tags.map(tag => (
                          <span 
                            key={tag}
                            style={{
                              background: 'var(--light-bg)',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '12px',
                              fontSize: '0.8rem',
                              color: 'var(--text-secondary)'
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ 
                      textAlign: 'right',
                      minWidth: '100px'
                    }}>
                      <div style={{ 
                        fontSize: '0.8rem',
                        color: getEventStatus(event).color,
                        fontWeight: '600'
                      }}>
                        {getEventStatus(event).status}
                      </div>
                      <div style={{ 
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                        marginTop: '0.25rem'
                      }}>
                        {event.registered}/{event.capacity}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const isUserRegistered = (eventId) => {
    if (!user) return false;
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    return currentUser.myEvents && currentUser.myEvents.includes(eventId);
  };

  const isEventFull = (event) => {
    return event.registered >= event.capacity;
  };

  return (
    <Layout>
      <section className="calendar-page" style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
        <div className="container">
          {/* Back Button */}
          <div style={{ marginBottom: '1.5rem' }}>
            <button className="btn btn-outline" onClick={() => navigate(-1)}>
              <i className="fas fa-arrow-left"></i> Back
            </button>
          </div>

          {/* Header */}
          <div className="page-header" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <h1>Event Calendar</h1>
            <div className="calendar-controls" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button className="btn btn-outline" onClick={previousMonth}>
                <i className="fas fa-chevron-left"></i>
              </button>
              <span id="currentMonth" style={{ 
                fontSize: '1.2rem', 
                fontWeight: '600',
                minWidth: '140px',
                textAlign: 'center'
              }}>
                {getMonthName()}
              </span>
              <button className="btn btn-outline" onClick={nextMonth}>
                <i className="fas fa-chevron-right"></i>
              </button>
              <button className="btn btn-primary" onClick={goToToday}>
                Today
              </button>
            </div>
          </div>

          {/* View Toggle */}
          <div className="view-toggle" style={{
            display: 'flex',
            gap: '0.5rem',
            marginBottom: '2rem',
            background: 'white',
            padding: '0.5rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <button 
              className={`toggle-btn ${currentView === 'month' ? 'active' : ''}`}
              onClick={() => switchView('month')}
              style={{
                padding: '0.75rem 1.5rem',
                border: 'none',
                background: currentView === 'month' ? 'var(--primary-color)' : 'transparent',
                color: currentView === 'month' ? 'white' : 'var(--text-secondary)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: currentView === 'month' ? '600' : '400',
                transition: 'all 0.2s ease'
              }}
            >
              Month
            </button>
            <button 
              className={`toggle-btn ${currentView === 'week' ? 'active' : ''}`}
              onClick={() => switchView('week')}
              style={{
                padding: '0.75rem 1.5rem',
                border: 'none',
                background: currentView === 'week' ? 'var(--primary-color)' : 'transparent',
                color: currentView === 'week' ? 'white' : 'var(--text-secondary)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: currentView === 'week' ? '600' : '400',
                transition: 'all 0.2s ease'
              }}
            >
              Week
            </button>
            <button 
              className={`toggle-btn ${currentView === 'list' ? 'active' : ''}`}
              onClick={() => switchView('list')}
              style={{
                padding: '0.75rem 1.5rem',
                border: 'none',
                background: currentView === 'list' ? 'var(--primary-color)' : 'transparent',
                color: currentView === 'list' ? 'white' : 'var(--text-secondary)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: currentView === 'list' ? '600' : '400',
                transition: 'all 0.2s ease'
              }}
            >
              List
            </button>
          </div>

          {/* Calendar Views */}
          {currentView === 'month' && renderMonthView()}
          {currentView === 'week' && renderWeekView()}
          {currentView === 'list' && renderListView()}

          {/* Event Details Sidebar */}
          <div 
            className="event-details-sidebar"
            style={{
              position: 'fixed',
              top: '0',
              right: '0',
              width: '350px',
              height: '100%',
              background: 'white',
              boxShadow: '-2px 0 10px rgba(0,0,0,0.1)',
              transform: sidebarOpen ? 'translateX(0)' : 'translateX(100%)',
              transition: 'transform 0.3s ease',
              zIndex: '1000',
              overflowY: 'auto'
            }}
          >
            <div className="sidebar-header" style={{
              padding: '1.5rem',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0 }}>Event Details</h3>
              <button 
                className="close-btn"
                onClick={() => setSidebarOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)'
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              {sidebarContent || (
                <p style={{ 
                  color: 'var(--text-secondary)', 
                  textAlign: 'center', 
                  marginTop: '2rem' 
                }}>
                  Select an event to view details
                </p>
              )}
            </div>
          </div>

          {/* Overlay for sidebar */}
          {sidebarOpen && (
            <div 
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0,0,0,0.5)',
                zIndex: 999,
                transition: 'opacity 0.3s ease'
              }}
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </div>
      </section>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          isOpen={isEventModalOpen}
          onClose={() => setIsEventModalOpen(false)}
          onRegister={handleRegister}
          onCancelRSVP={handleCancelRSVP}
          onDownloadTicket={handleDownloadTicket}
          isUserRegistered={isUserRegistered(selectedEvent.id)}
          isEventFull={isEventFull(selectedEvent)}
          user={user}
          formatDate={formatDate}
          formatTime={formatTime}
          getEventStatus={getEventStatus}
        />
      )}
    </Layout>
  );
};

export default Calendar;