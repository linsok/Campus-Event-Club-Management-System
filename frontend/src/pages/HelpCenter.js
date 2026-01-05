// src/pages/HelpCenter.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout/Layout';

const HelpCenter = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('');

  // FAQ data
  const faqSections = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: 'fas fa-user-circle',
      faqs: [
        {
          question: 'How do I create an account?',
          answer: 'Click the "Register" button in the top menu. Choose whether you\'re a Student/User or an Organizer, then fill in your details. Students need to provide their Student ID, Faculty, and Year. Organizers need to provide their Organization/Company name.'
        },
        {
          question: 'What\'s the difference between Student and Organizer accounts?',
          answer: 'Student/User accounts can browse events, RSVP, join clubs, and view the calendar. Organizer accounts have additional permissions to create and manage events, manage club memberships, and submit proposals.'
        }
      ]
    },
    {
      id: 'events',
      title: 'Events',
      icon: 'fas fa-calendar-alt',
      faqs: [
        {
          question: 'How do I RSVP for an event?',
          answer: 'Browse events on the Events page, click on an event card to view details, then click the "RSVP" button. You\'ll receive a confirmation and the event will appear in your "My Events" section.'
        },
        {
          question: 'How do I create an event?',
          answer: 'You need an Organizer account to create events. Once logged in, go to your Dashboard and click "Create Event". Fill in all required details including title, description, date, time, location, and category. Submit for admin approval.'
        },
        {
          question: 'Can I cancel my RSVP?',
          answer: 'Yes! Go to "My Events" in your dashboard, find the event, and click "Cancel RSVP". Please cancel at least 24 hours before the event if possible.'
        }
      ]
    },
    {
      id: 'clubs',
      title: 'Clubs',
      icon: 'fas fa-users',
      faqs: [
        {
          question: 'How do I join a club?',
          answer: 'Visit the Clubs page, browse or search for clubs, click on a club to view details, then click "Join Club". You\'ll be added to the club\'s member list and receive updates about club activities.'
        },
        {
          question: 'How do I propose a new club?',
          answer: 'Go to the Proposals page (accessible from Clubs page), click "Propose New Club", fill in the club details including name, description, category, and objectives. Submit for admin review and approval.'
        }
      ]
    },
    {
      id: 'account',
      title: 'Account & Settings',
      icon: 'fas fa-cog',
      faqs: [
        {
          question: 'How do I reset my password?',
          answer: 'Click "Forgot Password?" on the login page, enter your registered email, and follow the instructions sent to your email to reset your password.'
        },
        {
          question: 'How do I update my profile?',
          answer: 'Log in to your account, click on your profile icon in the top right, select "Profile", and update your information. Don\'t forget to save your changes!'
        }
      ]
    }
  ];

  // Filter FAQs based on search query
  const filteredSections = faqSections.map(section => {
    if (!searchQuery.trim()) return section;
    
    const filteredFaqs = section.faqs.filter(faq => 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    return filteredFaqs.length > 0 ? { ...section, faqs: filteredFaqs } : null;
  }).filter(Boolean);

  // Toggle FAQ section
  const toggleSection = (sectionId) => {
    setActiveSection(activeSection === sectionId ? '' : sectionId);
  };

  return (
    <Layout>
      <section className="help-center-page" style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="page-header" style={{ textAlign: 'center' }}>
            <i className="fas fa-question-circle" style={{ fontSize: '3rem', color: 'var(--primary-color)', marginBottom: '1rem' }}></i>
            <h1>Help Center</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Find answers to common questions</p>
          </div>

          {/* Search Box */}
          <div style={{ margin: '2rem 0' }}>
            <div className="input-group" style={{ maxWidth: '600px', margin: '0 auto' }}>
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search for help..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '1rem', 
                  border: '2px solid var(--border-color)', 
                  borderRadius: '8px', 
                  fontSize: '1rem' 
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: '0 0.5rem'
                  }}
                >
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>
          </div>

          {/* FAQ Sections */}
          <div style={{ marginTop: '3rem' }}>
            {filteredSections.length > 0 ? (
              filteredSections.map((section) => (
                <div key={section.id} className="faq-section" style={{ marginBottom: '2rem' }}>
                  <h2 
                    style={{ 
                      color: 'var(--primary-color)', 
                      marginBottom: '1rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                    onClick={() => toggleSection(section.id)}
                  >
                    <i className={section.icon}></i>
                    {section.title}
                    <i 
                      className={`fas fa-chevron-${activeSection === section.id ? 'up' : 'down'}`}
                      style={{ fontSize: '0.9rem', marginLeft: 'auto' }}
                    ></i>
                  </h2>
                  
                  {activeSection === section.id && section.faqs.map((faq, index) => (
                    <div 
                      key={index} 
                      className="faq-item" 
                      style={{ 
                        background: 'white', 
                        padding: '1.5rem', 
                        borderRadius: '8px', 
                        marginBottom: '1rem', 
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                    >
                      <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                        {faq.question}
                      </h3>
                      <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                  
                  {activeSection !== section.id && section.faqs.slice(0, 1).map((faq, index) => (
                    <div 
                      key={index} 
                      className="faq-item" 
                      style={{ 
                        background: 'white', 
                        padding: '1.5rem', 
                        borderRadius: '8px', 
                        marginBottom: '1rem', 
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                    >
                      <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                        {faq.question}
                      </h3>
                      <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                        {faq.answer}
                      </p>
                      {section.faqs.length > 1 && (
                        <button
                          onClick={() => toggleSection(section.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--primary-color)',
                            cursor: 'pointer',
                            padding: '0.5rem 0',
                            fontSize: '0.9rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem'
                          }}
                        >
                          View {section.faqs.length - 1} more {section.faqs.length - 1 === 1 ? 'question' : 'questions'}
                          <i className="fas fa-chevron-right" style={{ fontSize: '0.8rem' }}></i>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                <i className="fas fa-search" style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }}></i>
                <h3>No results found</h3>
                <p>Try different keywords or browse the categories above</p>
              </div>
            )}
          </div>

          {/* Contact Support */}
          <div style={{ 
            background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', 
            padding: '2rem', 
            borderRadius: '12px', 
            textAlign: 'center', 
            color: 'white', 
            marginTop: '3rem' 
          }}>
            <h2 style={{ marginBottom: '1rem' }}>Still need help?</h2>
            <p style={{ marginBottom: '1.5rem', opacity: 0.9 }}>Our support team is here to assist you</p>
            <Link 
              to="/contact" 
              className="btn" 
              style={{ 
                background: 'white', 
                color: 'var(--primary-color)', 
                padding: '0.75rem 2rem', 
                borderRadius: '8px', 
                textDecoration: 'none', 
                fontWeight: '600', 
                display: 'inline-block' 
              }}
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default HelpCenter;