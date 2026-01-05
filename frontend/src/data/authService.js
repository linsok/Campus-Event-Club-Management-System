// src/data/authService.js
class AuthService {
  getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  setCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  login(email, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      this.setCurrentUser(user);
      return user;
    }
    return null;
  }

  logout() {
    localStorage.removeItem('currentUser');
  }

  register(userData) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if user already exists
    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: 'User already exists' };
    }

    const newUser = {
      id: Date.now(),
      ...userData,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    this.setCurrentUser(newUser);

    return { success: true, user: newUser };
  }

  updateUserProfile(updatedUserData) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = this.getCurrentUser();
    
    if (!currentUser) return null;

    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex !== -1) {
      // Merge updates
      users[userIndex] = { ...users[userIndex], ...updatedUserData };
      localStorage.setItem('users', JSON.stringify(users));
    }

    // Update current user in localStorage
    const updatedCurrentUser = { ...currentUser, ...updatedUserData };
    this.setCurrentUser(updatedCurrentUser);
    
    return updatedCurrentUser;
  }

  changePassword(newPassword) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = this.getCurrentUser();
    
    if (!currentUser) return false;

    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex !== -1) {
      users[userIndex].password = newPassword;
      localStorage.setItem('users', JSON.stringify(users));
      
      // Update current user
      currentUser.password = newPassword;
      this.setCurrentUser(currentUser);
      return true;
    }
    
    return false;
  }
}

export const authService = new AuthService();