// src/pages/Clubs.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import ChatbotWidget from '../components/Chatbot/ChatbotWidget';
import ClubModal from '../components/Clubs/ClubModal';
//import ConfirmationModal from '../components/ConfirmationModal'; // Create this component
import '../styles/style.css';

const Clubs = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [clubs, setClubs] = useState([]);
  const [filteredClubs, setFilteredClubs] = useState([]);
  const [filters, setFilters] = useState({
    category: 'all',
    faculty: 'all',
    search: ''
  });
  const [selectedClub, setSelectedClub] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showFABMenu, setShowFABMenu] = useState(false);
  
  // Add these states for confirmation
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [clubToLeave, setClubToLeave] = useState(null);
  const [confirmMessage, setConfirmMessage] = useState('');

  useEffect(() => {
    // Load clubs and user data
    const storedClubs = JSON.parse(localStorage.getItem('clubs')) || [];
    const user = JSON.parse(localStorage.getItem('currentUser'));
    
    setClubs(storedClubs);
    setFilteredClubs(storedClubs);
    setCurrentUser(user);
    
    // Check URL parameters for club ID
    const clubId = searchParams.get('id');
    if (clubId && storedClubs.length > 0) {
      const club = storedClubs.find(c => c.id === parseInt(clubId));
      if (club) {
        setSelectedClub(club);
        setIsModalOpen(true);
      }
    }
  }, [searchParams]);

  const applyFilters = () => {
    let filtered = [...clubs];
    
    // Category filter
    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(club => club.category === filters.category);
    }
    
    // Faculty filter
    if (filters.faculty && filters.faculty !== 'all') {
      filtered = filtered.filter(club => club.faculty === filters.faculty || club.faculty === 'all');
    }
    
    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(club => 
        club.name.toLowerCase().includes(searchTerm) ||
        club.description.toLowerCase().includes(searchTerm)
      );
    }
    
    setFilteredClubs(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [filters, clubs]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearchChange = (e) => {
    setFilters(prev => ({
      ...prev,
      search: e.target.value
    }));
  };

  const handleClubClick = (club) => {
    setSelectedClub(club);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedClub(null);
  };

  const joinClub = (clubId) => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    const updatedClubs = clubs.map(club => {
      if (club.id === clubId) {
        return { ...club, members: club.members + 1 };
      }
      return club;
    });
    
    // Update user
    const updatedUser = {
      ...currentUser,
      myClubs: [...(currentUser.myClubs || []), clubId]
    };
    
    // Update localStorage
    localStorage.setItem('clubs', JSON.stringify(updatedClubs));
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    // Update users list
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
      users[userIndex].myClubs = updatedUser.myClubs;
      localStorage.setItem('users', JSON.stringify(users));
    }
    
    setClubs(updatedClubs);
    setCurrentUser(updatedUser);
    alert('Successfully joined the club!');
  };

  const confirmLeaveClub = (clubId) => {
    const club = clubs.find(c => c.id === clubId);
    if (!club) return;
    
    setClubToLeave(clubId);
    setConfirmMessage(`Are you sure you want to leave "${club.name}"?`);
    setShowConfirmModal(true);
  };

  const handleLeaveClub = () => {
    if (!clubToLeave) return;
    
    const updatedClubs = clubs.map(club => {
      if (club.id === clubToLeave) {
        return { ...club, members: Math.max(0, club.members - 1) };
      }
      return club;
    });
    
    // Update user
    const updatedUser = {
      ...currentUser,
      myClubs: currentUser.myClubs.filter(id => id !== clubToLeave)
    };
    
    // Update localStorage
    localStorage.setItem('clubs', JSON.stringify(updatedClubs));
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    // Update users list
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
      users[userIndex].myClubs = updatedUser.myClubs;
      localStorage.setItem('users', JSON.stringify(users));
    }
    
    setClubs(updatedClubs);
    setCurrentUser(updatedUser);
    setShowConfirmModal(false);
    setClubToLeave(null);
    alert('Left the club successfully!');
  };

  const viewClubEvents = (clubId) => {
    const club = clubs.find(c => c.id === clubId);
    if (club) {
      navigate(`/events?club=${encodeURIComponent(club.name)}`);
    }
  };

  const isMember = (clubId) => {
    return currentUser && currentUser.myClubs && currentUser.myClubs.includes(clubId);
  };

  const isOrganizer = currentUser && currentUser.role === 'organizer';

  const createClubCard = (club) => {
    const isUserMember = isMember(club.id);
    
    return (
      <div key={club.id} className="club-card" onClick={() => handleClubClick(club)}>
        <div className="club-logo">
          {club.logo?.includes('<i') ? (
            <div dangerouslySetInnerHTML={{ __html: club.logo }} />
          ) : (
            <img src={club.logo || '/default-club-logo.png'} alt={club.name} />
          )}
        </div>
        <h3 className="club-name">{club.name}</h3>
        <p className="club-description">{club.description}</p>
        <div className="club-stats">
          <div className="club-stat">
            <strong>{club.members}</strong>
            <span>Members</span>
          </div>
          <div className="club-stat">
            <strong>{club.events || 0}</strong>
            <span>Events</span>
          </div>
        </div>
        {currentUser && (
          <div className="club-actions" style={{ marginTop: '1rem' }}>
            {isUserMember ? (
              <button 
                className="btn btn-outline btn-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  confirmLeaveClub(club.id);
                }}
                style={{ width: '100%' }}
              >
                <i className="fas fa-sign-out-alt"></i> Leave Club
              </button>
            ) : (
              <button 
                className="btn btn-primary btn-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  joinClub(club.id);
                }}
                style={{ width: '100%' }}
              >
                <i className="fas fa-user-plus"></i> Join Club
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="clubs-page">
      <Navbar />
      
      {/* Hero Section */}
      <section className="page-hero page-hero-clubs">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <p className="hero-breadcrumb">Join Communities</p>
          <h1 className="hero-title">Campus <span>Clubs</span></h1>
        </div>
      </section>

      {/* Clubs Section */}
      <section className="clubs-page" style={{ padding: '0 2rem 4rem' }}>
        <div className="container">
          <div className="content-box">
            <div className="page-header">
              <h2>Campus Clubs</h2>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <Link to="/club-calendar" className="btn btn-outline">
                  <i className="fas fa-calendar-alt"></i> Calendar
                </Link>
                <Link to="/club-gallery" className="btn btn-outline">
                  <i className="fas fa-images"></i> Gallery
                </Link>
              </div>
            </div>

            {/* Filters */}
            <div className="filters-bar">
              <div className="filter-group">
                <label htmlFor="clubCategoryFilter">Category:</label>
                <select 
                  id="clubCategoryFilter" 
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                >
                  <option value="all">All Categories</option>
                  <option value="academic">Academic</option>
                  <option value="sports">Sports</option>
                  <option value="arts">Arts & Culture</option>
                  <option value="technology">Technology</option>
                  <option value="social">Social Service</option>
                </select>
              </div>
              <div className="filter-group">
                <label htmlFor="facultyFilter">Faculty:</label>
                <select 
                  id="facultyFilter" 
                  name="faculty"
                  value={filters.faculty}
                  onChange={handleFilterChange}
                >
                  <option value="all">All Faculties</option>
                  <option value="engineering">Engineering</option>
                  <option value="science">Science</option>
                  <option value="arts">Arts</option>
                  <option value="business">Business</option>
                </select>
              </div>
              <div className="filter-group">
                <label htmlFor="searchClubs">Search:</label>
                <div className="search-input-wrapper">
                  <i className="fas fa-search"></i>
                  <input
                    type="text"
                    id="searchClubs"
                    placeholder="Search clubs..."
                    value={filters.search}
                    onChange={handleSearchChange}
                  />
                </div>
              </div>
              
              {/* Create Button for Organizers */}
              {isOrganizer && (
                <div className="filter-create-dropdown organizer-only" style={{ position: 'relative', marginLeft: 'auto' }}>
                  <button 
                    className="btn-icon-create" 
                    id="filterCreateBtn"
                    title="Create"
                    onClick={() => setShowCreateMenu(!showCreateMenu)}
                  >
                    <i className="fas fa-plus-circle"></i>
                  </button>
                  {showCreateMenu && (
                    <div className="filter-create-menu" id="filterCreateMenu">
                      <Link to="/create-club" className="filter-dropdown-item" onClick={() => setShowCreateMenu(false)}>
                        <i className="fas fa-users"></i> Create Club
                      </Link>
                      <Link to="/proposals" className="filter-dropdown-item" onClick={() => setShowCreateMenu(false)}>
                        <i className="fas fa-lightbulb"></i> Proposal
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Clubs Grid */}
          <div className="clubs-grid-full" id="clubsGrid">
            {filteredClubs.length === 0 ? (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No clubs found.
              </p>
            ) : (
              filteredClubs.map(club => createClubCard(club))
            )}
          </div>
        </div>
      </section>

      {/* Floating Action Button for Organizers */}
      {isOrganizer && (
        <div className="fab-container">
          <button 
            className="fab-main" 
            id="fabMain"
            onClick={() => setShowFABMenu(!showFABMenu)}
          >
            <i className="fas fa-plus"></i>
          </button>
          {showFABMenu && (
            <div className="fab-menu" id="fabMenu">
              <button 
                className="fab-option" 
                onClick={() => navigate('/create-club')}
              >
                <i className="fas fa-users"></i>
                <span>Create Club</span>
              </button>
              <button 
                className="fab-option" 
                onClick={() => navigate('/proposals')}
              >
                <i className="fas fa-lightbulb"></i>
                <span>Propose Club</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Club Detail Modal */}
      <ClubModal
        club={selectedClub}
        isOpen={isModalOpen}
        onClose={closeModal}
        currentUser={currentUser}
        onJoinClub={joinClub}
        onLeaveClub={confirmLeaveClub}
        onViewClubEvents={viewClubEvents}
      />

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="modal show">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Confirm Action</h3>
              <span className="close" onClick={() => setShowConfirmModal(false)}>&times;</span>
            </div>
            <div className="modal-body">
              <p>{confirmMessage}</p>
              <div className="modal-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button 
                  className="btn btn-outline" 
                  onClick={() => setShowConfirmModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleLeaveClub}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ChatbotWidget />
    </div>
  );
};

export default Clubs;