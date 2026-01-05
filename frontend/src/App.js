// src/App.js
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import axios from 'axios';
import './styles/style.css';
import './styles/legal-pages.css';
import './styles/ai-advisor.css';
import Layout from './components/Layout/Layout';
import authService from './services/authService';

// Import pages (same as yours)
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import Clubs from './pages/Clubs';
import Profile from './pages/Profile';
import ForgotPassword from './pages/ForgotPassword';
import EmailVerificationCode from './pages/EmailVerificationCode';
import ResetPassword from './pages/ResetPassword';
import CreateEvent from './pages/CreateEvent';
import CreateClub from './pages/CreateClub';
import MyEvents from './pages/MyEvents';
import AttendanceScan from './pages/AttendanceScan';
import Proposals from './pages/Proposals';
import AIAdvisor from './pages/AIAdvisor';
import Calendar from './pages/Calendar';
import ClubCalendar from './pages/ClubCalendar';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEvents from './pages/admin/AdminEvents';
import AdminClubs from './pages/admin/AdminClubs';
import AdminUsers from './pages/admin/AdminUsers';
import AdminTickets from './pages/admin/AdminTickets';
import Notifications from './pages/Notifications';
import Gallery from './pages/Gallery';
import ClubGallery from './pages/ClubGallery';
import RegistrationConfirmed from './pages/RegistrationConfirmed';
import Contact from './pages/Contact';
import HelpCenter from './pages/HelpCenter';
import Privacy from './pages/Privacy';
import Settings from './pages/Settings';
import Terms from './pages/Terms';
import VerifyEmail from './pages/VerifyEmail';

// Admin Layout
import AdminLayout from './components/Admin/AdminLayout';

// Global axios configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Configure axios defaults
axios.defaults.baseURL = API_URL;
axios.defaults.headers.post['Content-Type'] = 'application/json';
axios.defaults.headers.put['Content-Type'] = 'application/json';
axios.defaults.headers.patch['Content-Type'] = 'application/json';

// Add request interceptor to include token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle common errors
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Handle 401 Unauthorized - redirect to login
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      
      // Handle 403 Forbidden
      if (error.response.status === 403) {
        console.error('Access forbidden:', error.response.data);
      }
      
      // Handle 500 Internal Server Error
      if (error.response.status === 500) {
        console.error('Server error:', error.response.data);
      }
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error setting up request:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// API Connection Test Component
const ApiConnectionTest = () => {
  const [apiStatus, setApiStatus] = useState('testing');
  const [apiVersion, setApiVersion] = useState('');
  
  useEffect(() => {
    const testApiConnection = async () => {
      try {
        // Test Django REST API endpoint
        const response = await axios.get('http://localhost:8000/api/health/');
        if (response.status === 200) {
          setApiStatus('connected');
          setApiVersion(response.data.version || '1.0.0');
          console.log('✅ Backend API connected successfully');
        } else {
          setApiStatus('error');
        }
      } catch (error) {
        setApiStatus('disconnected');
        console.warn('⚠️ Backend API not reachable:', error.message);
        console.warn('Make sure Django server is running on', API_URL);
      }
    };
    
    testApiConnection();
    
    // Test every 30 seconds
    const interval = setInterval(testApiConnection, 30000);
    return () => clearInterval(interval);
  }, []);
  
  // Show connection status in console only
  useEffect(() => {
    if (apiStatus === 'connected') {
      console.log(`🎯 Backend API: ${apiStatus} | Version: ${apiVersion}`);
    } else if (apiStatus === 'disconnected') {
      console.warn(`🚨 Backend API: ${apiStatus} | URL: ${API_URL}`);
    }
  }, [apiStatus, apiVersion]);
  
  return null; // Don't render anything visible
};

// Email Verification Check Component (DISABLED)
const EmailVerificationCheck = ({ children }) => {
  // Disabled email verification check
  return children;
};

// Protected Route Component with improved error handling
const ProtectedRoute = ({ children, adminOnly = false, allowedRoles = null, requireVerification = true }) => {
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = authService.getCurrentUser();
        
        if (!user) {
          // Store intended path for redirect after login
          localStorage.setItem('intendedPath', window.location.pathname);
          setIsAuthorized(false);
          setIsChecking(false);
          return;
        }
        
        // Admin only check
        if (adminOnly && user.role !== 'admin') {
          setIsAuthorized(false);
          setIsChecking(false);
          return;
        }
        
        // Role-based access check
        if (allowedRoles && !allowedRoles.includes(user.role)) {
          setIsAuthorized(false);
          setIsChecking(false);
          return;
        }
        
        // Email verification check (if required)
        if (requireVerification && !user.email_verified && window.location.pathname !== '/verify-email') {
          setIsAuthorized(false);
          setIsChecking(false);
          return;
        }
        
        setIsAuthorized(true);
        setIsChecking(false);
      } catch (error) {
        console.error('Auth check error:', error);
        setIsAuthorized(false);
        setIsChecking(false);
      }
    };
    
    checkAuth();
  }, [adminOnly, allowedRoles, requireVerification]);
  
  if (isChecking) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }
  
  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }
  
  return (
    <EmailVerificationCheck>
      {children}
    </EmailVerificationCheck>
  );
};

// Main App Component
function App() {
  return (
    <AuthProvider>
      <ApiConnectionTest />
      <Router>
        <div className="app-container">
          {/* Connection Status Banner (for debugging) */}
          {process.env.NODE_ENV === 'development' && (
            <div 
              className="api-status-banner" 
              style={{
                position: 'fixed',
                top: 0,
                right: 0,
                backgroundColor: '#333',
                color: 'white',
                padding: '4px 8px',
                fontSize: '12px',
                zIndex: 9999,
                borderRadius: '0 0 0 4px'
              }}
            >
              API: {process.env.REACT_APP_API_URL || 'http://localhost:8000'}
            </div>
          )}
          
          <Routes>
            {/* Public Routes without Layout */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-code" element={<EmailVerificationCode />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            
            {/* Public Routes with Layout */}
            <Route path="/" element={
              <Layout>
                <Home />
              </Layout>
            } />
            <Route path="/events" element={
              <Layout>
                <Events />
              </Layout>
            } />
            <Route path="/clubs" element={
              <Layout>
                <Clubs />
              </Layout>
            } />
            <Route path="/contact" element={
              <Layout>
                <Contact />
              </Layout>
            } />
            <Route path="/help-center" element={
              <Layout>
                <HelpCenter />
              </Layout>
            } />
            <Route path="/privacy" element={
              <Layout>
                <Privacy />
              </Layout>
            } />
            <Route path="/terms" element={
              <Layout>
                <Terms />
              </Layout>
            } />
            
            {/* Protected Routes with Layout */}
            <Route path="/dashboard" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/create-event" element={
              <ProtectedRoute allowedRoles={['organizer', 'admin']} requireVerification={false}>
                <Layout>
                  <CreateEvent />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/create-club" element={
              <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']} requireVerification={false}>
                <Layout>
                  <CreateClub />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/my-events" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <MyEvents />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/attendance-scan" element={
              <ProtectedRoute allowedRoles={['organizer', 'admin']} requireVerification={false}>
                <Layout>
                  <AttendanceScan />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/proposals" element={
              <ProtectedRoute allowedRoles={['organizer', 'admin']} requireVerification={false}>
                <Layout>
                  <Proposals />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/ai-advisor" element={
              <ProtectedRoute allowedRoles={['organizer', 'admin']} requireVerification={false}>
                <Layout>
                  <AIAdvisor />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/calendar" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <Calendar />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/club-calendar" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <ClubCalendar />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <Notifications />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/gallery" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <Gallery />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/club-gallery" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <ClubGallery />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute requireVerification={false}>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/registration-confirmed/:eventId" element={
              <ProtectedRoute>
                <Layout>
                  <RegistrationConfirmed />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* Admin Routes with AdminLayout */}
            <Route path="/admin" element={
              <ProtectedRoute adminOnly>
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/events" element={
              <ProtectedRoute adminOnly>
                <AdminLayout>
                  <AdminEvents />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/clubs" element={
              <ProtectedRoute adminOnly>
                <AdminLayout>
                  <AdminClubs />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute adminOnly>
                <AdminLayout>
                  <AdminUsers />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/tickets" element={
              <ProtectedRoute adminOnly>
                <AdminLayout>
                  <AdminTickets />
                </AdminLayout>
              </ProtectedRoute>
            } />
            
            {/* 404 Route */}
            <Route path="*" element={
              <Layout>
                <div className="page-not-found">
                  <h1>404 - Page Not Found</h1>
                  <p>The page you are looking for doesn't exist.</p>
                  <a href="/" className="btn btn-primary">Go Home</a>
                </div>
              </Layout>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;