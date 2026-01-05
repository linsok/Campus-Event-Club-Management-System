import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { dataService } from '../services/dataService';
import ChatbotWidget from '../components/Chatbot/ChatbotWidget';

function Dashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [stats, setStats] = useState({
    myEvents: 0,
    myClubs: 0,
    upcomingCount: 0,
    totalAttendees: 0
  });
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [myClubs, setMyClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check authentication
    const user = authService.getCurrentUser();
    if (!user) {
      navigate('/login');
      return;
    }

    setCurrentUser(user);
    loadDashboardData(user);
  }, [navigate]);

  const loadDashboardData = async (user) => {
    try {
      const events = await dataService.getEvents();
      const clubs = await dataService.getClubs();

      // Calculate stats
      const myEvents = user.myEvents || [];
      const myClubsList = user.myClubs || [];
      
      const today = new Date();
      const upcoming = events.filter(event => {
        const eventDate = new Date(event.date);
        return eventDate >= today && myEvents.includes(event.id);
      });

      // Total attendees (for organizers)
      let totalAttendees = 0;
      if (user.role === 'organizer') {
        const myOrganizedEvents = events.filter(event => event.club === user.club);
        totalAttendees = myOrganizedEvents.reduce((sum, event) => sum + (event.registered || 0), 0);
      }

      // Get user's upcoming events (first 5)
      const userUpcomingEvents = events.filter(event => {
        const eventDate = new Date(event.date);
        return eventDate >= today && myEvents.includes(event.id);
      }).slice(0, 5);

      // Get user's clubs (first 6)
      const userClubs = clubs.filter(club => myClubsList.includes(club.id)).slice(0, 6);

      setStats({
        myEvents: myEvents.length,
        myClubs: myClubsList.length,
        upcomingCount: upcoming.length,
        totalAttendees
      });

      setUpcomingEvents(userUpcomingEvents);
      setMyClubs(userClubs);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const handleViewEvent = (eventId) => {
    navigate(`/events?id=${eventId}`);
  };

  const handleViewClub = (clubId) => {
    navigate(`/clubs?id=${clubId}`);
  };

  const isOrganizer = currentUser?.role === 'organizer';

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <main style={{ paddingTop: '80px', minHeight: '100vh', background: '#f5f5f5' }}>
        <div className="container" style={{ padding: '2rem' }}>
          {/* Hero Section */}
          <div 
            className="dashboard-hero" 
            style={{ 
              position: 'relative', 
              padding: 0, 
              borderRadius: '20px', 
              color: 'white', 
              marginBottom: '2rem', 
              overflow: 'hidden', 
              boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)'
            }}
          >
            {/* Background Image with Overlay */}
            <div className="dashboard-hero-bg"></div>
            <div style={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              width: '100%', 
              height: '100%', 
              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.85) 0%, rgba(118, 75, 162, 0.85) 100%)', 
              zIndex: 1 
            }}></div>
            
            <div style={{ position: 'relative', zIndex: 2, padding: '3rem 2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div style={{ 
                  width: '80px', 
                  height: '80px', 
                  background: 'rgba(255,255,255,0.2)', 
                  backdropFilter: 'blur(10px)', 
                  borderRadius: '20px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '2.5rem', 
                  boxShadow: '0 8px 20px rgba(0,0,0,0.1)' 
                }}>
                  <i className="fas fa-user-circle"></i>
                </div>
                <div>
                  <h1 style={{ fontSize: '2.5rem', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>
                    Welcome back, <span id="userNameGreeting">{currentUser?.firstName || 'User'}</span>!
                  </h1>
                  <p style={{ fontSize: '1.15rem', opacity: 0.95, margin: '0.5rem 0 0 0', fontWeight: 500 }}>
                    Manage your events and activities
                  </p>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '2rem' }}>
                {isOrganizer && (
                  <div className="organizer-only" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button 
                      className="btn"
                      style={{ 
                        background: 'white', 
                        color: 'var(--primary-color)', 
                        padding: '0.85rem 1.8rem', 
                        borderRadius: '12px', 
                        fontWeight: 700, 
                        border: 'none', 
                        cursor: 'pointer', 
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)', 
                        transition: 'all 0.3s', 
                        fontSize: '1rem' 
                      }}
                      onClick={() => navigate('/create-event')}
                      onMouseOver={(e) => {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.25)';
                      }}
                      onMouseOut={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                      }}
                    >
                      <i className="fas fa-plus-circle"></i> Create New Event
                    </button>
                    
                    <button 
                      className="btn"
                      style={{ 
                        background: 'white', 
                        color: 'var(--secondary-color)', 
                        padding: '0.85rem 1.8rem', 
                        borderRadius: '12px', 
                        fontWeight: 700, 
                        border: 'none', 
                        cursor: 'pointer', 
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)', 
                        transition: 'all 0.3s', 
                        fontSize: '1rem' 
                      }}
                      onClick={() => navigate('/create-club')}
                      onMouseOver={(e) => {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.25)';
                      }}
                      onMouseOut={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                      }}
                    >
                      <i className="fas fa-users"></i> Create New Club
                    </button>
                    
                    <button 
                      className="btn"
                      style={{ 
                        background: 'white', 
                        color: '#ff9800', 
                        padding: '0.85rem 1.8rem', 
                        borderRadius: '12px', 
                        fontWeight: 700, 
                        border: 'none', 
                        cursor: 'pointer', 
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)', 
                        transition: 'all 0.3s', 
                        fontSize: '1rem' 
                      }}
                      onClick={() => navigate('/attendance-scan')}
                      onMouseOver={(e) => {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.25)';
                      }}
                      onMouseOut={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                      }}
                    >
                      <i className="fas fa-qrcode"></i> Attendance Scan
                    </button>
                  </div>
                )}
                
                <button 
                  className="btn"
                  style={{ 
                    background: 'rgba(255,255,255,0.2)', 
                    backdropFilter: 'blur(10px)', 
                    color: 'white', 
                    padding: '0.85rem 1.8rem', 
                    borderRadius: '12px', 
                    fontWeight: 600, 
                    border: '2px solid rgba(255,255,255,0.3)', 
                    cursor: 'pointer', 
                    transition: 'all 0.3s', 
                    fontSize: '1rem' 
                  }}
                  onClick={() => navigate('/proposals')}
                  onMouseOver={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.3)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.2)';
                  }}
                >
                  <i className="fas fa-file-alt"></i> My Proposals
                </button>
                
                <button 
                  className="btn"
                  style={{ 
                    background: 'rgba(255,255,255,0.95)', 
                    color: 'var(--primary-color)', 
                    padding: '0.85rem 1.8rem', 
                    borderRadius: '12px', 
                    fontWeight: 700, 
                    border: '2px solid rgba(255,255,255,0.5)', 
                    cursor: 'pointer', 
                    transition: 'all 0.3s', 
                    fontSize: '1rem', 
                    boxShadow: '0 4px 15px rgba(0,0,0,0.15)' 
                  }}
                  onClick={() => navigate('/ai-advisor')}
                  onMouseOver={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.15)';
                  }}
                >
                  <i className="fas fa-robot"></i> AI Event Advisor
                </button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
            gap: '1.5rem', 
            marginBottom: '3rem' 
          }}>
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  width: '50px', 
                  height: '50px', 
                  background: '#e3f2fd', 
                  borderRadius: '12px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: '#2196f3', 
                  fontSize: '1.5rem' 
                }}>
                  <i className="fas fa-calendar"></i>
                </div>
                <div>
                  <h3 style={{ fontSize: '2rem', margin: 0, color: 'var(--text-primary)' }}>
                    {stats.myEvents}
                  </h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>My Events</p>
                </div>
              </div>
            </div>
            
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  width: '50px', 
                  height: '50px', 
                  background: '#f3e5f5', 
                  borderRadius: '12px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: '#9c27b0', 
                  fontSize: '1.5rem' 
                }}>
                  <i className="fas fa-users"></i>
                </div>
                <div>
                  <h3 style={{ fontSize: '2rem', margin: 0, color: 'var(--text-primary)' }}>
                    {stats.myClubs}
                  </h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>My Clubs</p>
                </div>
              </div>
            </div>
            
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  width: '50px', 
                  height: '50px', 
                  background: '#e8f5e9', 
                  borderRadius: '12px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: '#4caf50', 
                  fontSize: '1.5rem' 
                }}>
                  <i className="fas fa-clock"></i>
                </div>
                <div>
                  <h3 style={{ fontSize: '2rem', margin: 0, color: 'var(--text-primary)' }}>
                    {stats.upcomingCount}
                  </h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Upcoming</p>
                </div>
              </div>
            </div>
            
            {isOrganizer && (
              <div className="organizer-only" style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ 
                    width: '50px', 
                    height: '50px', 
                    background: '#fff3e0', 
                    borderRadius: '12px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    color: '#ff9800', 
                    fontSize: '1.5rem' 
                  }}>
                    <i className="fas fa-user-friends"></i>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '2rem', margin: 0, color: 'var(--text-primary)' }}>
                      {stats.totalAttendees}
                    </h3>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Attendees</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Events */}
          <div style={{ 
            background: 'white', 
            padding: '2rem', 
            borderRadius: '12px', 
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)', 
            marginBottom: '2rem' 
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>
                <i className="fas fa-calendar-alt"></i> Upcoming Events
              </h2>
              <Link to="/events" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 600 }}>
                View All <i className="fas fa-arrow-right"></i>
              </Link>
            </div>
            
            {upcomingEvents.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                No upcoming events. <Link to="/events" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>Browse events</Link>
              </p>
            ) : (
              <div id="upcomingEventsList" style={{ display: 'grid', gap: '1rem' }}>
                {upcomingEvents.map(event => (
                  <div 
                    key={event.id}
                    className="event-card-compact"
                    style={{ 
                      display: 'flex', 
                      gap: '1rem', 
                      padding: '1rem', 
                      border: '1px solid #e0e0e0', 
                      borderRadius: '8px', 
                      cursor: 'pointer', 
                      transition: 'all 0.3s' 
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                    onClick={() => handleViewEvent(event.id)}
                  >
                    <img 
                      src={event.image} 
                      alt={event.title} 
                      style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} 
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>{event.title}</h4>
                      <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        <div><i className="fas fa-calendar"></i> {formatDate(event.date)}</div>
                        <div><i className="fas fa-map-marker-alt"></i> {event.venue}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Clubs */}
          <div style={{ 
            background: 'white', 
            padding: '2rem', 
            borderRadius: '12px', 
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)' 
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>
                <i className="fas fa-users"></i> My Clubs
              </h2>
              <Link to="/clubs" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 600 }}>
                View All <i className="fas fa-arrow-right"></i>
              </Link>
            </div>
            
            {myClubs.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', gridColumn: '1/-1', padding: '2rem' }}>
                No clubs joined yet. <Link to="/clubs" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>Explore clubs</Link>
              </p>
            ) : (
              <div id="myClubsList" style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
                gap: '1.5rem' 
              }}>
                {myClubs.map(club => (
                  <div 
                    key={club.id}
                    className="club-card-compact"
                    style={{ 
                      background: 'white', 
                      padding: '1.5rem', 
                      borderRadius: '8px', 
                      textAlign: 'center', 
                      cursor: 'pointer', 
                      border: '1px solid #e0e0e0', 
                      transition: 'all 0.3s' 
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-5px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                    onClick={() => handleViewClub(club.id)}
                  >
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                      {club.logo ? (
                        <i className={club.logo}></i>
                      ) : (
                        <i className="fas fa-users"></i>
                      )}
                    </div>
                    <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>{club.name}</h4>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <strong>{club.members || 0}</strong> Members
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      
      <ChatbotWidget currentUser={currentUser} />
    </div>
  );
}

export default Dashboard;