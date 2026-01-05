import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/style.css';
import './styles/legal-pages.css';
import './styles/ai-advisor.css';
import App from './App';

// Initialize default users if needed
const initializeDefaultData = () => {
  if (!localStorage.getItem('users')) {
    const defaultUsers = [
      {
        id: 1,
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@campus.edu',
        password: 'admin123',
        role: 'admin',
        emailVerified: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        firstName: 'John',
        lastName: 'Student',
        email: 'student@campus.edu',
        password: 'student123',
        role: 'student',
        emailVerified: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 3,
        firstName: 'Jane',
        lastName: 'Organizer',
        email: 'organizer@campus.edu',
        password: 'organizer123',
        role: 'organizer',
        emailVerified: true,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('users', JSON.stringify(defaultUsers));
  }
};

initializeDefaultData();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);