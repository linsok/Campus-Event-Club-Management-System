import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      {/* Keep the same JSX but remove CSS imports */}
      <div className="footer-main">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section footer-brand">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
                <img 
                  src="/img/logo1.png" 
                  alt="CluboraX Logo" 
                  style={{ height: '35px', filter: 'brightness(0) invert(1)' }}
                />
                <h3 style={{ margin: 0, fontFamily: "'Fredoka One', cursive", fontSize: '1.3rem' }}>
                  CluboraX
                </h3>
              </div>
              <p style={{ marginBottom: '0.8rem', maxWidth: '320px' }}>
                Your one-stop platform for campus activities and club management.
              </p>
            </div>
            <div className="footer-section">
              <h4>Support</h4>
              <ul>
                <li><Link to="/help-center">Help Center</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
                <li><Link to="/privacy">Privacy Policy</Link></li>
                <li><Link to="/terms">Terms of Service</Link></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Follow Us</h4>
              <div className="social-links">
                <a href="#" aria-label="Facebook"><i className="fab fa-facebook"></i></a>
                <a href="#" aria-label="Twitter"><i className="fab fa-twitter"></i></a>
                <a href="#" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
                <a href="#" aria-label="LinkedIn"><i className="fab fa-linkedin"></i></a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Campus Event Management System. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;