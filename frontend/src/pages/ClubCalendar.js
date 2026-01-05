// src/pages/ClubCalendar.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../hooks/useAuth';
import { toast } from '../utils/helpers';
import ActivityModal from '../components/ClubCalendar/ActivityModal';
import '../styles/style.css';

const ClubCalendar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentView, setCurrentView] = useState('month');
  const [clubActivities, setClubActivities] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarContent, setSidebarContent] = useState(null);
  const [selectedClub, setSelectedClub] = useState('all');

  // Load data on mount
  useEffect(() => {
    loadClubActivities();
    loadClubs();
  }, []);

  // Load club activities
  const loadClubActivities = () => {
    const stored = localStorage.getItem('clubActivities');
    if (stored) {
      setClubActivities(JSON.parse(stored));
    } else {
      // Generate sample club activities
      const sampleActivities = generateSampleActivities();
      localStorage.setItem('clubActivities', JSON.stringify(sampleActivities));
      setClubActivities(sampleActivities);
    }
  };

  // Load clubs
  const loadClubs = () => {
    const stored = localStorage.getItem('clubs');
    if (stored) {
      setClubs(JSON.parse(stored));
    } else {
      // Generate sample clubs if none exist
      const sampleClubs = generateSampleClubs();
      localStorage.setItem('clubs', JSON.stringify(sampleClubs));
      setClubs(sampleClubs);
    }
  };

  const generateSampleActivities = () => {
    const today = new Date();
    const activities = [
      // Tech Club activities
      {
        id: 1,
        title: 'Weekly Coding Workshop',
        description: 'Learn web development with hands-on coding exercises.',
        type: 'workshop',
        club: 'Tech Club',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString().split('T')[0],
        time: '18:00',
        endTime: '20:00',
        venue: 'Computer Lab 3',
        recurring: 'weekly',
        participants: 45,
        maxParticipants: 50,
        tags: ['Coding', 'Workshop', 'Beginner Friendly']
      },
      {
        id: 2,
        title: 'AI Research Meeting',
        description: 'Discussion on latest AI research papers and projects.',
        type: 'meeting',
        club: 'Tech Club',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3).toISOString().split('T')[0],
        time: '16:00',
        endTime: '18:00',
        venue: 'Science Building 201',
        recurring: 'biweekly',
        participants: 25,
        maxParticipants: 30,
        tags: ['AI', 'Research', 'Discussion']
      },
      // Music Society activities
      {
        id: 3,
        title: 'Band Practice',
        description: 'Weekly practice session for campus bands.',
        type: 'practice',
        club: 'Music Society',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2).toISOString().split('T')[0],
        time: '19:00',
        endTime: '21:00',
        venue: 'Music Room',
        recurring: 'weekly',
        participants: 15,
        maxParticipants: 20,
        tags: ['Music', 'Practice', 'Bands']
      },
      {
        id: 4,
        title: 'Open Mic Night',
        description: 'Showcase your talent at our monthly open mic event.',
        type: 'event',
        club: 'Music Society',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14).toISOString().split('T')[0],
        time: '20:00',
        endTime: '23:00',
        venue: 'Student Center Cafe',
        recurring: 'monthly',
        participants: 80,
        maxParticipants: 100,
        tags: ['Performance', 'Entertainment', 'Social']
      },
      // Sports Club activities
      {
        id: 5,
        title: 'Basketball Training',
        description: 'Weekly training session for basketball team.',
        type: 'training',
        club: 'Sports Club',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4).toISOString().split('T')[0],
        time: '17:00',
        endTime: '19:00',
        venue: 'Sports Complex Court',
        recurring: 'weekly',
        participants: 20,
        maxParticipants: 25,
        tags: ['Basketball', 'Training', 'Fitness']
      },
      {
        id: 6,
        title: 'Inter-Club Tournament',
        description: 'Annual sports tournament between different campus clubs.',
        type: 'tournament',
        club: 'Sports Club',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 21).toISOString().split('T')[0],
        time: '09:00',
        endTime: '17:00',
        venue: 'Sports Complex',
        recurring: 'annual',
        participants: 150,
        maxParticipants: 200,
        tags: ['Tournament', 'Competition', 'Sports']
      },
      // Arts Club activities
      {
        id: 7,
        title: 'Painting Workshop',
        description: 'Learn basic painting techniques with professional guidance.',
        type: 'workshop',
        club: 'Arts Club',
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7).toISOString().split('T')[0],
        time: '15:00',
        endTime: '18:00',
        venue: 'Arts Center Studio',
        recurring: 'monthly',
        participants: 30,
        maxParticipants: 35,
        tags: ['Art', 'Painting', 'Creative']
      }
    ];
    return activities;
  };

  const generateSampleClubs = () => {
    return [
      {
        id: 1,
        name: 'Tech Club',
        description: 'For technology enthusiasts and aspiring developers.',
        category: 'Technology',
        members: 150,
        president: 'Alex Johnson',
        color: '#667eea'
      },
      {
        id: 2,
        name: 'Music Society',
        description: 'For musicians and music lovers of all skill levels.',
        category: 'Music',
        members: 120,
        president: 'Sarah Williams',
        color: '#ed64a6'
      },
      {
        id: 3,
        name: 'Sports Club',
        description: 'Promoting sports and physical activities on campus.',
        category: 'Sports',
        members: 200,
        president: 'Michael Chen',
        color: '#48bb78'
      },
      {
        id: 4,
        name: 'Arts Club',
        description: 'For creative expression through various art forms.',
        category: 'Arts',
        members: 80,
        president: 'Emma Rodriguez',
        color: '#ecc94b'
      }
    ];
  };

  // Filter activities based on selected club
  const getFilteredActivities = () => {
    if (selectedClub === 'all') {
      return clubActivities;
    }
    return clubActivities.filter(activity => activity.club === selectedClub);
  };

  const filteredActivities = getFilteredActivities();

  // Format functions
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getMonthName = () => {
    return currentDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  };

  const getClubColor = (clubName) => {
    const club = clubs.find(c => c.name === clubName);
    return club?.color || '#667eea';
  };

  const getActivityTypeIcon = (type) => {
    switch(type) {
      case 'workshop': return 'fas fa-chalkboard-teacher';
      case 'meeting': return 'fas fa-users';
      case 'practice': return 'fas fa-music';
      case 'training': return 'fas fa-running';
      case 'event': return 'fas fa-calendar-alt';
      case 'tournament': return 'fas fa-trophy';
      default: return 'fas fa-calendar';
    }
  };

  const getRecurringText = (recurring) => {
    switch(recurring) {
      case 'weekly': return 'Weekly';
      case 'biweekly': return 'Bi-weekly';
      case 'monthly': return 'Monthly';
      case 'annual': return 'Annual';
      default: return 'One-time';
    }
  };

  // Navigation functions
  const previousMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  const nextMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // View switching
  const switchView = (view) => {
    setCurrentView(view);
  };

  // Event handlers
  const handleSelectDate = (dateStr) => {
    if (!dateStr) return;
    
    const dayActivities = filteredActivities.filter(activity => activity.date === dateStr);
    setSelectedDate(dateStr);
    
    if (dayActivities.length === 0) {
      setSidebarContent(
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <i className="fas fa-calendar-times" style={{ fontSize: '3rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}></i>
          <h4 style={{ marginBottom: '0.5rem' }}>No Activities</h4>
          <p style={{ color: 'var(--text-secondary)' }}>
            No club activities scheduled for {formatDate(dateStr)}
          </p>
        </div>
      );
    } else {
      setSidebarContent(
        <div>
          <h4 style={{ marginBottom: '1rem' }}>{formatDate(dateStr)}</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {dayActivities.map(activity => (
              <div 
                key={activity.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '1rem',
                  cursor: 'pointer',
                  borderLeft: `4px solid ${getClubColor(activity.club)}`
                }}
                onClick={() => handleShowActivity(activity.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h5 style={{ margin: '0 0 0.5rem 0' }}>{activity.title}</h5>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <i className={getActivityTypeIcon(activity.type)} style={{ color: getClubColor(activity.club) }}></i>
                      <span style={{ fontSize: '0.9rem', color: getClubColor(activity.club), fontWeight: '600' }}>
                        {activity.club}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        • {formatTime(activity.time)}
                      </span>
                    </div>
                  </div>
                  <span style={{
                    fontSize: '0.75rem',
                    background: 'var(--light-bg)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    color: 'var(--text-secondary)'
                  }}>
                    {activity.participants}/{activity.maxParticipants}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    setSidebarOpen(true);
  };

  const handleShowActivity = (activityId) => {
    const activity = filteredActivities.find(a => a.id === activityId);
    if (activity) {
      setSelectedActivity(activity);
      setIsActivityModalOpen(true);
      setSidebarOpen(false);
    }
  };

  const handleJoinActivity = (activityId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const updatedActivities = filteredActivities.map(activity => {
      if (activity.id === activityId && activity.participants < activity.maxParticipants) {
        return { ...activity, participants: activity.participants + 1 };
      }
      return activity;
    });

    // Update both filtered activities and all activities
    const allActivities = [...clubActivities];
    const activityIndex = allActivities.findIndex(a => a.id === activityId);
    if (activityIndex !== -1 && allActivities[activityIndex].participants < allActivities[activityIndex].maxParticipants) {
      allActivities[activityIndex].participants += 1;
      localStorage.setItem('clubActivities', JSON.stringify(allActivities));
      setClubActivities(allActivities);
    }

    toast('Successfully joined the activity!', 'success');
    setIsActivityModalOpen(false);
  };

  const handleLeaveActivity = (activityId) => {
    if (!window.confirm('Are you sure you want to leave this activity?')) return;

    const allActivities = [...clubActivities];
    const activityIndex = allActivities.findIndex(a => a.id === activityId);
    if (activityIndex !== -1 && allActivities[activityIndex].participants > 0) {
      allActivities[activityIndex].participants -= 1;
      localStorage.setItem('clubActivities', JSON.stringify(allActivities));
      setClubActivities(allActivities);
    }

    toast('Successfully left the activity.', 'info');
    setIsActivityModalOpen(false);
  };

  // Render functions for different views
  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    
    const firstDayIndex = firstDay.getDay();
    const lastDayDate = lastDay.getDate();
    const prevLastDayDate = prevLastDay.getDate();
    
    let days = [];
    
    // Previous month days
    for (let i = firstDayIndex; i > 0; i--) {
      days.push({
        date: prevLastDayDate - i + 1,
        isCurrentMonth: false,
        activities: []
      });
    }
    
    // Current month days
    for (let i = 1; i <= lastDayDate; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayActivities = filteredActivities.filter(activity => activity.date === dateStr);
      
      days.push({
        date: i,
        isCurrentMonth: true,
        isToday: isToday(year, month, i),
        activities: dayActivities,
        dateStr: dateStr
      });
    }
    
    // Next month days
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: i,
        isCurrentMonth: false,
        activities: []
      });
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <div className="calendar-view">
        <div className="calendar-grid">
          <div className="calendar-header">
            {dayNames.map(day => (
              <div key={day} className="calendar-day-name">{day}</div>
            ))}
          </div>
          <div className="calendar-body">
            {days.map((day, index) => {
              const classes = ['calendar-day'];
              if (!day.isCurrentMonth) classes.push('other-month');
              if (day.isToday) classes.push('today');
              
              return (
                <div 
                  key={index}
                  className={classes.join(' ')}
                  onClick={() => day.dateStr && handleSelectDate(day.dateStr)}
                >
                  <div className="day-number">{day.date}</div>
                  <div className="day-events">
                    {day.activities.slice(0, 3).map(activity => {
                      const clubColor = getClubColor(activity.club);
                      return (
                        <div 
                          key={activity.id}
                          className="day-event"
                          title={`${activity.club}: ${activity.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShowActivity(activity.id);
                          }}
                          style={{ 
                            background: clubColor,
                            borderLeft: `3px solid ${clubColor}80`
                          }}
                        >
                          <i className={getActivityTypeIcon(activity.type)} style={{ marginRight: '0.25rem' }}></i>
                          {activity.title}
                        </div>
                      );
                    })}
                    {day.activities.length > 3 && (
                      <div className="day-event" style={{ background: 'var(--text-secondary)' }}>
                        +{day.activities.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const isToday = (year, month, day) => {
    const today = new Date();
    return today.getFullYear() === year && 
           today.getMonth() === month && 
           today.getDate() === day;
  };

  const renderWeekView = () => {
    const startOfWeek = getStartOfWeek(currentDate);
    
    return (
      <div className="calendar-view" style={{ display: currentView === 'week' ? 'block' : 'none' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(7, 1fr)', 
          gap: '1px', 
          background: 'var(--border-color)' 
        }}>
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date(startOfWeek);
            date.setDate(date.getDate() + i);
            
            const dateStr = date.toISOString().split('T')[0];
            const dayActivities = filteredActivities.filter(activity => activity.date === dateStr);
            
            return (
              <div key={i} style={{ 
                background: 'white', 
                padding: '1rem', 
                minHeight: '400px',
                borderLeft: i === 0 ? 'none' : '1px solid var(--border-color)'
              }}>
                <h4 style={{ 
                  marginBottom: '1rem', 
                  textAlign: 'center',
                  color: date.getDay() === 0 ? 'var(--danger-color)' : 
                         date.getDay() === 6 ? 'var(--primary-color)' : 'var(--text-primary)'
                }}>
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}<br />
                  {date.getDate()}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {dayActivities.map(activity => {
                    const clubColor = getClubColor(activity.club);
                    return (
                      <div 
                        key={activity.id}
                        style={{ 
                          background: clubColor, 
                          color: 'white', 
                          padding: '0.5rem', 
                          borderRadius: '4px', 
                          fontSize: '0.85rem', 
                          cursor: 'pointer',
                          borderLeft: `3px solid ${clubColor}80`
                        }}
                        onClick={() => handleShowActivity(activity.id)}
                      >
                        <div style={{ fontWeight: '600' }}>
                          <i className={getActivityTypeIcon(activity.type)} style={{ marginRight: '0.25rem' }}></i>
                          {formatTime(activity.time)}
                        </div>
                        <div>{activity.title}</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.9, marginTop: '0.25rem' }}>
                          {activity.club} • {activity.participants}/{activity.maxParticipants}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const renderListView = () => {
    const today = new Date();
    const groupedActivities = {};
    
    filteredActivities.forEach(activity => {
      const activityDate = new Date(activity.date);
      if (activityDate >= today) {
        if (!groupedActivities[activity.date]) {
          groupedActivities[activity.date] = [];
        }
        groupedActivities[activity.date].push(activity);
      }
    });
    
    const sortedDates = Object.keys(groupedActivities).sort();
    
    if (sortedDates.length === 0) {
      return (
        <div className="calendar-view" style={{ display: currentView === 'list' ? 'block' : 'none' }}>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
            No upcoming club activities.
            {selectedClub !== 'all' && ` Try selecting "All Clubs" to see more activities.`}
          </p>
        </div>
      );
    }
    
    return (
      <div className="calendar-view" style={{ display: currentView === 'list' ? 'block' : 'none' }}>
        <div className="activities-list-view">
          {sortedDates.map(date => (
            <div key={date} style={{ marginBottom: '2rem' }}>
              <h3 style={{ 
                marginBottom: '1rem', 
                color: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <i className="fas fa-calendar-day"></i>
                {formatDate(date)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {groupedActivities[date].map(activity => {
                  const clubColor = getClubColor(activity.club);
                  return (
                    <div 
                      key={activity.id}
                      className="activity-list-item"
                      onClick={() => handleShowActivity(activity.id)}
                      style={{
                        display: 'flex',
                        gap: '1rem',
                        padding: '1rem',
                        background: 'white',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        cursor: 'pointer',
                        transition: 'transform 0.2s ease',
                        borderLeft: `4px solid ${clubColor}`
                      }}
                    >
                      <div style={{
                        width: '60px',
                        height: '60px',
                        background: clubColor,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '1.5rem'
                      }}>
                        <i className={getActivityTypeIcon(activity.type)}></i>
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ 
                          margin: '0 0 0.5rem 0',
                          fontSize: '1.1rem',
                          color: 'var(--text-primary)'
                        }}>
                          {activity.title}
                        </h4>
                        <div style={{ 
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '1rem',
                          color: 'var(--text-secondary)',
                          fontSize: '0.9rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <i className="fas fa-clock"></i>
                            {formatTime(activity.time)}
                            {activity.endTime && ` - ${formatTime(activity.endTime)}`}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <i className="fas fa-map-marker-alt"></i>
                            {activity.venue}
                          </div>
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.25rem',
                            color: clubColor,
                            fontWeight: '600'
                          }}>
                            <i className="fas fa-users"></i>
                            {activity.club}
                          </div>
                        </div>
                        <div style={{ 
                          marginTop: '0.5rem',
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '0.5rem'
                        }}>
                          <span style={{
                            background: 'var(--light-bg)',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '12px',
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)'
                          }}>
                            <i className="fas fa-redo" style={{ marginRight: '0.25rem' }}></i>
                            {getRecurringText(activity.recurring)}
                          </span>
                          {activity.tags && activity.tags.map(tag => (
                            <span 
                              key={tag}
                              style={{
                                background: 'var(--light-bg)',
                                padding: '0.2rem 0.6rem',
                                borderRadius: '12px',
                                fontSize: '0.8rem',
                                color: 'var(--text-secondary)'
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div style={{ 
                        textAlign: 'right',
                        minWidth: '80px'
                      }}>
                        <div style={{ 
                          fontSize: '0.8rem',
                          color: activity.participants >= activity.maxParticipants ? 'var(--danger-color)' : 'var(--success-color)',
                          fontWeight: '600'
                        }}>
                          {activity.participants >= activity.maxParticipants ? 'Full' : 'Available'}
                        </div>
                        <div style={{ 
                          fontSize: '0.85rem',
                          color: 'var(--text-secondary)',
                          marginTop: '0.25rem'
                        }}>
                          {activity.participants}/{activity.maxParticipants}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const isUserJoined = (activityId) => {
    if (!user) return false;
    // In a real app, you would check from user's joined activities
    return false;
  };

  const isActivityFull = (activity) => {
    return activity.participants >= activity.maxParticipants;
  };

  return (
    <Layout>
      <section className="calendar-page" style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
        <div className="container">
          {/* Back Button */}
          <div style={{ marginBottom: '1.5rem' }}>
            <button className="btn btn-outline" onClick={() => navigate(-1)}>
              <i className="fas fa-arrow-left"></i> Back
            </button>
          </div>

          {/* Header */}
          <div className="page-header" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <h1 style={{ marginBottom: '0.5rem' }}>Club Activities Calendar</h1>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                View and join club activities across campus
              </p>
            </div>
            <div className="calendar-controls" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button className="btn btn-outline" onClick={previousMonth}>
                <i className="fas fa-chevron-left"></i>
              </button>
              <span id="currentMonth" style={{ 
                fontSize: '1.2rem', 
                fontWeight: '600',
                minWidth: '140px',
                textAlign: 'center'
              }}>
                {getMonthName()}
              </span>
              <button className="btn btn-outline" onClick={nextMonth}>
                <i className="fas fa-chevron-right"></i>
              </button>
              <button className="btn btn-primary" onClick={goToToday}>
                Today
              </button>
            </div>
          </div>

          {/* Club Filter */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginBottom: '2rem',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Filter by Club:</label>
              <select
                value={selectedClub}
                onChange={(e) => setSelectedClub(e.target.value)}
                style={{
                  padding: '0.5rem 1rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '6px',
                  backgroundColor: 'white',
                  minWidth: '150px'
                }}
              >
                <option value="all">All Clubs</option>
                {clubs.map(club => (
                  <option key={club.id} value={club.name}>
                    {club.name}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ 
              display: 'flex',
              gap: '0.5rem',
              flexWrap: 'wrap'
            }}>
              {clubs.map(club => (
                <button
                  key={club.id}
                  onClick={() => setSelectedClub(club.name)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: selectedClub === club.name ? club.color : `${club.color}20`,
                    color: selectedClub === club.name ? 'white' : club.color,
                    border: `1px solid ${club.color}40`,
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: club.color
                  }}></div>
                  {club.name}
                  <span style={{ fontSize: '0.75rem' }}>
                    ({filteredActivities.filter(a => a.club === club.name).length})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* View Toggle */}
          <div className="view-toggle" style={{
            display: 'flex',
            gap: '0.5rem',
            marginBottom: '2rem',
            background: 'white',
            padding: '0.5rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <button 
              className={`toggle-btn ${currentView === 'month' ? 'active' : ''}`}
              onClick={() => switchView('month')}
              style={{
                padding: '0.75rem 1.5rem',
                border: 'none',
                background: currentView === 'month' ? 'var(--primary-color)' : 'transparent',
                color: currentView === 'month' ? 'white' : 'var(--text-secondary)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: currentView === 'month' ? '600' : '400',
                transition: 'all 0.2s ease'
              }}
            >
              Month
            </button>
            <button 
              className={`toggle-btn ${currentView === 'week' ? 'active' : ''}`}
              onClick={() => switchView('week')}
              style={{
                padding: '0.75rem 1.5rem',
                border: 'none',
                background: currentView === 'week' ? 'var(--primary-color)' : 'transparent',
                color: currentView === 'week' ? 'white' : 'var(--text-secondary)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: currentView === 'week' ? '600' : '400',
                transition: 'all 0.2s ease'
              }}
            >
              Week
            </button>
            <button 
              className={`toggle-btn ${currentView === 'list' ? 'active' : ''}`}
              onClick={() => switchView('list')}
              style={{
                padding: '0.75rem 1.5rem',
                border: 'none',
                background: currentView === 'list' ? 'var(--primary-color)' : 'transparent',
                color: currentView === 'list' ? 'white' : 'var(--text-secondary)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: currentView === 'list' ? '600' : '400',
                transition: 'all 0.2s ease'
              }}
            >
              List
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem'
          }}>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                {filteredActivities.length}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Total Activities
              </div>
            </div>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success-color)' }}>
                {filteredActivities.filter(a => a.participants < a.maxParticipants).length}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Available Activities
              </div>
            </div>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--warning-color)' }}>
                {clubs.length}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Active Clubs
              </div>
            </div>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                {filteredActivities.reduce((sum, a) => sum + a.participants, 0)}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Total Participants
              </div>
            </div>
          </div>

          {/* Calendar Views */}
          {currentView === 'month' && renderMonthView()}
          {currentView === 'week' && renderWeekView()}
          {currentView === 'list' && renderListView()}

          {/* Activity Details Sidebar */}
          <div 
            className="event-details-sidebar"
            style={{
              position: 'fixed',
              top: '0',
              right: '0',
              width: '350px',
              height: '100%',
              background: 'white',
              boxShadow: '-2px 0 10px rgba(0,0,0,0.1)',
              transform: sidebarOpen ? 'translateX(0)' : 'translateX(100%)',
              transition: 'transform 0.3s ease',
              zIndex: '1000',
              overflowY: 'auto'
            }}
          >
            <div className="sidebar-header" style={{
              padding: '1.5rem',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0 }}>Activity Details</h3>
              <button 
                className="close-btn"
                onClick={() => setSidebarOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)'
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              {sidebarContent || (
                <p style={{ 
                  color: 'var(--text-secondary)', 
                  textAlign: 'center', 
                  marginTop: '2rem' 
                }}>
                  Click on a date to view club activities
                </p>
              )}
            </div>
          </div>

          {/* Overlay for sidebar */}
          {sidebarOpen && (
            <div 
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0,0,0,0.5)',
                zIndex: 999,
                transition: 'opacity 0.3s ease'
              }}
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </div>
      </section>

      {/* Activity Detail Modal */}
      {selectedActivity && (
        <ActivityModal
          activity={selectedActivity}
          isOpen={isActivityModalOpen}
          onClose={() => setIsActivityModalOpen(false)}
          onJoin={handleJoinActivity}
          onLeave={handleLeaveActivity}
          isUserJoined={isUserJoined(selectedActivity.id)}
          isActivityFull={isActivityFull(selectedActivity)}
          user={user}
          formatDate={formatDate}
          formatTime={formatTime}
          getClubColor={getClubColor}
          getActivityTypeIcon={getActivityTypeIcon}
          getRecurringText={getRecurringText}
        />
      )}
    </Layout>
  );
};

export default ClubCalendar;