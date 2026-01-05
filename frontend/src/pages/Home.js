// src/pages/Home.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// Import components
import EventCard from '../components/Events/EventCard';
import ClubCard from '../components/Clubs/ClubCard';
import ChatbotWidget from '../components/Chatbot/ChatbotWidget';

// Import services
import { dataService } from '../services/dataService';
import authService from '../services/authService';

function Home() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalClubs: 0,
    totalParticipants: 0
  });
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [popularClubs, setPopularClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Load initial data
    loadInitialData();
    
    // Get current user if logged in
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    
    // Set body class based on user role
    if (user && user.role) {
      document.body.classList.add(`${user.role}-role`);
    }

    // Cleanup function
    return () => {
      if (user && user.role) {
        document.body.classList.remove(`${user.role}-role`);
      }
    };
  }, []);

  const loadInitialData = async () => {
    try {
      const events = await dataService.getEvents();
      const clubs = await dataService.getClubs();
      
      // Calculate stats
      const today = new Date();
      const upcomingEvents = events.filter(event => new Date(event.date) >= today);
      const totalParticipants = events.reduce((sum, event) => sum + event.registered, 0);
      
      setStats({
        totalEvents: upcomingEvents.length,
        totalClubs: clubs.length,
        totalParticipants
      });

      // Get featured events (first 4)
      setFeaturedEvents(events.slice(0, 4));
      
      // Get popular clubs (first 4)
      setPopularClubs(clubs.slice(0, 4));
      
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewEvent = (eventId) => {
    // In React Router, we can navigate to events page with ID
    window.location.href = `/events?id=${eventId}`;
  };

  const handleViewClub = (clubId) => {
    window.location.href = `/clubs?id=${clubId}`;
  };

  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to CluboraX</h1>
          <p>Discover, Join, and Manage Campus Activities</p>
        </div>
        <div className="hero-stats">
          <div className="stat-card">
            <i className="fas fa-calendar-alt"></i>
            <h3 id="totalEvents">{stats.totalEvents}</h3>
            <p>Upcoming Events</p>
          </div>
          <div className="stat-card">
            <i className="fas fa-users"></i>
            <h3 id="totalClubs">{stats.totalClubs}</h3>
            <p>Active Clubs</p>
          </div>
          <div className="stat-card">
            <i className="fas fa-user-graduate"></i>
            <h3 id="totalParticipants">{stats.totalParticipants}</h3>
            <p>Participants</p>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="featured-events">
        <div className="container">
          <div className="section-header">
            <h2>Featured Events</h2>
            <Link to="/events" className="view-all">
              View All <i className="fas fa-arrow-right"></i>
            </Link>
          </div>
          <div className="events-grid">
            {featuredEvents.map(event => (
              <EventCard 
                key={event.id} 
                event={event} 
                onClick={() => handleViewEvent(event.id)} 
              />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Clubs */}
      <section className="popular-clubs">
        <div className="container">
          <div className="section-header">
            <h2>Popular Clubs</h2>
            <Link to="/clubs" className="view-all">
              View All <i className="fas fa-arrow-right"></i>
            </Link>
          </div>
          <div className="clubs-grid">
            {popularClubs.map(club => (
              <ClubCard 
                key={club.id} 
                club={club} 
                onClick={() => handleViewClub(club.id)} 
              />
            ))}
          </div>
        </div>
      </section>

      {/* Pre-Footer CTA Section */}
      <section className="pre-footer-cta">
        <div className="container">
          <div className="cta-content">
            <div className="cta-image">
              <img src="/img/Pre-Footer CTA Section.jpg" alt="Pre-Footer CTA Section" />
            </div>
            <div className="cta-text">
              <h2>Discover. Connect. Celebrate.</h2>
              <p>Join over 5,000 students and hundreds of clubs from around campus in the ultimate event management platform. Create and propose new events, start your own club, discover the latest campus activities, connect with like-minded peers, and celebrate achievements in a vibrant, engaging environment.</p>
              <div className="cta-buttons">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started Today
                </Link>
                <Link to="/events" className="btn btn-outline btn-lg">
                  Browse Events
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chatbot Widget - Only add this here if not already in Layout */}
      <ChatbotWidget currentUser={currentUser} />
    </div>
  );
}

export default Home;