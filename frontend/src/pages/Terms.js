// src/pages/Terms.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout/Layout';

const Terms = () => {
  const [openAccordion, setOpenAccordion] = useState('');

  const toggleAccordion = (id) => {
    setOpenAccordion(openAccordion === id ? '' : id);
  };

  const accordionItems = [
    {
      id: 'acceptance',
      icon: 'fas fa-check-circle',
      title: 'Acceptance of Terms',
      subtitle: 'What you agree to when using our platform',
      content: (
        <div className="accordion-body">
          <p>By accessing and using Campus Events, you accept and agree to be bound by these terms. If you don't agree, please don't use our service.</p>
        </div>
      )
    },
    {
      id: 'user-accounts',
      icon: 'fas fa-user',
      title: 'User Accounts & Responsibilities',
      subtitle: 'Your obligations as a platform user',
      content: (
        <div className="accordion-body">
          <p>When you create an account, you agree to:</p>
          <ul>
            <li>Provide accurate and complete information</li>
            <li>Keep your account information up to date</li>
            <li>Maintain the security of your password</li>
            <li>Accept responsibility for all activities under your account</li>
            <li>Notify us immediately of any unauthorized access</li>
          </ul>
        </div>
      )
    },
    {
      id: 'prohibited',
      icon: 'fas fa-ban',
      title: 'Prohibited Conduct',
      subtitle: 'What you cannot do on our platform',
      content: (
        <div className="accordion-body">
          <p>You agree NOT to:</p>
          <ul>
            <li>Post harmful, threatening, or offensive content</li>
            <li>Impersonate others or misrepresent your identity</li>
            <li>Infringe on intellectual property rights</li>
            <li>Send spam or unauthorized advertising</li>
            <li>Interfere with the platform's operation</li>
            <li>Attempt to access unauthorized areas</li>
          </ul>
        </div>
      )
    },
    {
      id: 'events',
      icon: 'fas fa-calendar-check',
      title: 'Events & Attendance',
      subtitle: 'Rules for event registration and participation',
      content: (
        <div className="accordion-body">
          <p>When you RSVP for events:</p>
          <ul>
            <li>Attend the event or cancel your RSVP 24 hours in advance</li>
            <li>Follow event rules and organizer instructions</li>
            <li>Repeated no-shows may result in account restrictions</li>
            <li>Organizers may refuse entry for rule violations</li>
          </ul>
        </div>
      )
    },
    {
      id: 'clubs',
      icon: 'fas fa-users',
      title: 'Clubs & Membership',
      subtitle: 'Guidelines for club participation',
      content: (
        <div className="accordion-body">
          <p>Club membership guidelines:</p>
          <ul>
            <li>Memberships require approval from club administrators</li>
            <li>Participate actively and respectfully in club activities</li>
            <li>Clubs may remove members who violate rules</li>
            <li>Follow club-specific guidelines and policies</li>
          </ul>
        </div>
      )
    },
    {
      id: 'ip',
      icon: 'fas fa-copyright',
      title: 'Content & Intellectual Property',
      subtitle: 'Who owns what on the platform',
      content: (
        <div className="accordion-body">
          <p>You retain ownership of content you submit. By posting content, you grant us a license to use, display, and distribute it on our platform.</p>
          <p>The platform itself and its features are protected by intellectual property laws.</p>
        </div>
      )
    },
    {
      id: 'disclaimers',
      icon: 'fas fa-exclamation-triangle',
      title: 'Disclaimers & Limitations',
      subtitle: 'Important legal protections',
      content: (
        <div className="accordion-body">
          <p>The platform is provided "AS IS" without warranties. We're not liable for:</p>
          <ul>
            <li>Indirect or consequential damages</li>
            <li>Loss of data or profits</li>
            <li>Service interruptions or errors</li>
            <li>Third-party content or actions</li>
          </ul>
        </div>
      )
    },
    {
      id: 'termination',
      icon: 'fas fa-times-circle',
      title: 'Termination',
      subtitle: 'When and how accounts can be terminated',
      content: (
        <div className="accordion-body">
          <p>We may suspend or terminate your account immediately for:</p>
          <ul>
            <li>Violating these terms</li>
            <li>Engaging in prohibited conduct</li>
            <li>Causing harm to other users</li>
            <li>Any reason at our discretion</li>
          </ul>
        </div>
      )
    }
  ];

  const summaryCards = [
    {
      icon: 'fas fa-user-check',
      title: 'Be Respectful',
      description: 'Treat others with respect and follow community guidelines'
    },
    {
      icon: 'fas fa-shield-alt',
      title: 'Account Security',
      description: "You're responsible for keeping your account secure"
    },
    {
      icon: 'fas fa-gavel',
      title: 'Follow Rules',
      description: 'Comply with university policies and local laws'
    },
    {
      icon: 'fas fa-handshake',
      title: 'Fair Use',
      description: 'Use the platform responsibly and ethically'
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <div className="legal-hero">
        <h1><i className="fas fa-file-contract"></i> Terms of Service</h1>
        <p>Last updated: January 2025</p>
      </div>

      {/* Main Content Container */}
      <div className="container" style={{ maxWidth: '900px', margin: '0 auto', padding: '0 1rem' }}>
        {/* Quick Summary */}
        <div className="legal-summary">
          <h2>Terms at a Glance</h2>
          <p>Here's what you're agreeing to when using Campus Events:</p>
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
                <i className="fas fa-chevron-down accordion-toggle"></i>
              </div>
              <div className="accordion-content">
                {item.content}
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="legal-cta">
          <h2>Questions About These Terms?</h2>
          <p>Our legal team is here to clarify any concerns you may have</p>
          <Link to="/contact" className="btn">Contact Legal Team</Link>
        </div>

        {/* Additional Detailed Terms (Collapsed by default) */}
        <div className="card" style={{ marginTop: '2rem' }}>
          <details>
            <summary style={{ 
              cursor: 'pointer', 
              padding: '1rem', 
              fontWeight: '600', 
              color: 'var(--primary-color)',
              fontSize: '1.1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <i className="fas fa-file-alt"></i>
              View Complete Terms of Service
              <i className="fas fa-chevron-down" style={{ marginLeft: 'auto' }}></i>
            </summary>
            <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <section style={{ marginBottom: '2rem' }}>
                <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.75rem' }}>Additional Terms and Conditions</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  In addition to the terms outlined above, you also agree to the following:
                </p>
              </section>

              <section style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Event Creation (Organizers)</h4>
                <ul style={{ color: 'var(--text-secondary)', paddingLeft: '1.5rem', lineHeight: '1.6' }}>
                  <li>Provide accurate and complete information about your events</li>
                  <li>Comply with all applicable laws and university policies</li>
                  <li>Ensure the safety and well-being of event attendees</li>
                  <li>Obtain necessary permissions and approvals before hosting events</li>
                  <li>Respond to attendee inquiries and concerns in a timely manner</li>
                </ul>
              </section>

              <section style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Changes to Terms</h4>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  We reserve the right to modify or replace these Terms at any time. If a revision is material, we will provide at least 30 days' notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.
                </p>
              </section>

              <section style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Governing Law</h4>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  These Terms shall be governed and construed in accordance with the laws of the jurisdiction where your institution is located, without regard to its conflict of law provisions.
                </p>
              </section>

              <section style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Severability</h4>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  If any provision of these Terms is held to be invalid or unenforceable by a court, the remaining provisions of these Terms will remain in effect.
                </p>
              </section>

              <section>
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Contact Information</h4>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  If you have any questions about these Terms, please contact us:
                  <br /><br />
                  <strong>Email:</strong> legal@cluborax.edu<br />
                  <strong>Phone:</strong> +1 (555) 123-4567<br />
                  <strong>Address:</strong> 123 University Avenue, Campus Building, Room 456
                </p>
              </section>
            </div>
          </details>
        </div>
      </div>
    </Layout>
  );
};

export default Terms;