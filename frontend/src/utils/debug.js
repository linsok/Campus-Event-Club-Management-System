export const debugAuth = () => {
  console.log('=== DEBUG AUTH ===');
  
  // Check localStorage
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  
  console.log('Users in localStorage:', users);
  console.log('Current user:', currentUser);
  console.log('==================');
  
  return { users, currentUser };
};