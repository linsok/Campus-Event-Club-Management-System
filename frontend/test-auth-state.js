// Test script to check auth state debugging
console.log('🔍 Testing Auth State Debugging');
console.log('🔍 Current localStorage:', {
  access_token: localStorage.getItem('access_token') ? 'exists' : 'missing',
  refresh_token: localStorage.getItem('refresh_token') ? 'exists' : 'missing',
  currentUser: localStorage.getItem('currentUser') ? 'exists' : 'missing'
});

// Check current user
const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
console.log('🔍 Current user data:', currentUser);

// Check if useAuth hook should detect user
if (currentUser) {
  console.log('✅ User should be detected by useAuth hook');
  console.log('🔍 User email:', currentUser.email);
  console.log('🔍 User role:', currentUser.role);
} else {
  console.log('❌ No user found in localStorage');
}

// Test storage event
console.log('🔄 Triggering test storage event...');
window.dispatchEvent(new Event('storage'));
