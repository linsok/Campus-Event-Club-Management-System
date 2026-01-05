// src/hooks/useAuth.js
import { useState, useEffect, useContext, createContext } from 'react';
import { authService } from '../services/authService';

// Create the context
const AuthContext = createContext();

// Create the provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Function to refresh user state
  const refreshUser = () => {
    const currentUser = authService.getCurrentUser();
    console.log('🔍 useAuth refreshUser - Current user from localStorage:', currentUser);
    setUser(currentUser);
    setLoading(false);
  };

  useEffect(() => {
    // Check for existing session
    refreshUser();
    
    // Listen for storage changes (for cross-tab sync)
    const handleStorageChange = () => {
      refreshUser();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const login = (email, password) => {
    // Implement login logic
    const user = authService.login(email, password);
    if (user) {
      setUser(user);
      return { success: true, user };
    }
    return { success: false, message: 'Invalid credentials' };
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const register = (userData) => {
    const result = authService.register(userData);
    if (result.success) {
      setUser(result.user);
    }
    return result;
  };

  const updateUser = (updatedUserData) => {
    const updatedUser = authService.updateUserProfile(updatedUserData);
    setUser(updatedUser);
    return updatedUser;
  };

  const changePassword = (newPassword) => {
    return authService.changePassword(newPassword);
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    updateUser,
    changePassword
  };

  // Show loading state while checking auth
  if (loading) {
    return <div>Loading...</div>; // Or a proper loading component
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Create the hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};