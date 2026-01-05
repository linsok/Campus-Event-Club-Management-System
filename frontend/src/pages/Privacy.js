// src/pages/Privacy.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import '../styles/legal-pages.css';

const Privacy = () => {
  const [openAccordion, setOpenAccordion] = useState('');

  const toggleAccordion = (id) => {
    setOpenAccordion(openAccordion === id ? '' : id);
  };

  const accordionItems = [
    {
      id: 'info-collected',
      icon: 'fas fa-info-circle',
      title: 'What Information We Collect',
      subtitle: 'The data we gather to provide you with our services',
      content: (
        <div className="accordion-body">
          <p>We collect information that you provide directly to us:</p>
          <ul>
            <li><strong>Account Information:</strong> Name, email, student ID, faculty, year</li>
            <li><strong>Profile Data:</strong> Interests, club memberships, event registrations</li>
            <li><strong>Usage Data:</strong> How you interact with our platform</li>
            <li><strong>Technical Data:</strong> IP address, browser type, device information</li>
          </ul>
        </div>
      )
    },
    {
      id: 'info-use',
      icon: 'fas fa-cogs',
      title: 'How We Use Your Information',
      subtitle: 'Why we need your data and what we do with it',
      content: (
        <div className="accordion-body">
          <p>We use your information to:</p>
          <ul>
            <li>Create and manage your account</li>
            <li>Process event registrations and club memberships</li>
            <li>Send you notifications about events and activities</li>
            <li>Improve our platform and user experience</li>
            <li>Provide customer support</li>
          </ul>
        </div>
      )
    },
    {
      id: 'data-protection',
      icon: 'fas fa-shield-alt',
      title: 'How We Protect Your Data',
      subtitle: 'Security measures we have in place',
      content: (
        <div className="accordion-body">
          <p>We implement industry-standard security measures:</p>
          <ul>
            <li>Encrypted data transmission (HTTPS)</li>
            <li>Secure password storage with hashing</li>
            <li>Regular security audits and updates</li>
            <li>Limited access to personal data</li>
            <li>Secure servers and databases</li>
          </ul>
        </div>
      )
    },
    {
      id: 'rights-control',
      icon: 'fas fa-user-check',
      title: 'Your Rights & Control',
      subtitle: 'What you can do with your data',
      content: (
        <div className="accordion-body">
          <p>You have the right to:</p>
          <ul>
            <li><strong>Access:</strong> Request a copy of your personal data</li>
            <li><strong>Correct:</strong> Update incorrect or incomplete information</li>
            <li><strong>Delete:</strong> Request deletion of your account and data</li>
            <li><strong>Export:</strong> Download your data in a portable format</li>
            <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
          </ul>
        </div>
      )
    },
    {
      id: 'cookies',
      icon: 'fas fa-cookie-bite',
      title: 'Cookies & Tracking',
      subtitle: 'How we use cookies on our website',
      content: (
        <div className="accordion-body">
          <p>We use cookies to improve your experience. You can control cookies through your browser settings.</p>
          <ul>
            <li><strong>Essential Cookies:</strong> Required for the website to function</li>
            <li><strong>Preference Cookies:</strong> Remember your settings and choices</li>
            <li><strong>Analytics Cookies:</strong> Help us understand how you use our site</li>
          </ul>
        </div>
      )
    }
  ];

  const summaryCards = [
    {
      icon: 'fas fa-lock',
      title: 'We Protect Your Data',
      description: 'Your information is encrypted and securely stored'
    },
    {
      icon: 'fas fa-user-shield',
      title: "You're in Control",
      description: 'Access, update, or delete your data anytime'
    },
    {
      icon: 'fas fa-ban',
      title: 'No Selling Data',
      description: 'We never sell your personal information'
    },
    {
      icon: 'fas fa-eye',
      title: 'Transparent',
      description: 'Clear about what we collect and why'
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <div className="legal-hero">
        <h1><i className="fas fa-shield-alt"></i> Privacy Policy</h1>
        <p>Last updated: January 2025</p>
      </div>

      {/* Main Content Container */}
      <div className="container" style={{ maxWidth: '900px', margin: '0 auto', padding: '0 1rem' }}>
        {/* Quick Summary */}
        <div className="legal-summary">
          <h2>Privacy at a Glance</h2>
          <p>We care about your privacy. Here's what you need to know:</p>
          <div className="summary-grid">
            {summaryCards.map((card, index) => (
              <div key={index} className="summary-card">
                <i className={card.icon}></i>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Accordion Content */}
        <div className="legal-accordion">
          {accordionItems.map((item) => (
            <div 
              key={item.id} 
              className={`accordion-item ${openAccordion === item.id ? 'active' : ''}`}
            >
              <div 
                className="accordion-header" 
                onClick={() => toggleAccordion(item.id)}
              >
                <div className="accordion-icon">
                  <i className={item.icon}></i>
                </div>
                <div className="accordion-title">
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                </div>
                <i className={`fas fa-chevron-down accordion-toggle`}></i>
              </div>
              <div className="accordion-content">
                {item.content}
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="legal-cta">
          <h2>Questions About Your Privacy?</h2>
          <p>Our team is here to help you understand how we protect your data</p>
          <Link to="/contact" className="btn">Contact Privacy Team</Link>
        </div>
      </div>
    </Layout>
  );
};

export default Privacy;