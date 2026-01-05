// src/pages/Gallery.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../hooks/useAuth';
import PhotoViewer from '../components/Gallery/PhotoViewer';
import UploadModal from '../components/Gallery/UploadModal';
import '../styles/style.css';

const Gallery = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [albums, setAlbums] = useState([]);
  const [filter, setFilter] = useState('recent');
  const [clubFilter, setClubFilter] = useState('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isPhotoViewerOpen, setIsPhotoViewerOpen] = useState(false);

  // Load albums on mount
  useEffect(() => {
    loadGalleryAlbums();
  }, []);

  // Get albums from localStorage
  const getGalleryAlbums = () => {
    const stored = localStorage.getItem('galleryAlbums');
    if (stored) {
      return JSON.parse(stored);
    }
    
    // Generate sample albums if none exist
    return generateSampleAlbums();
  };

  const generateSampleAlbums = () => {
    const sampleAlbums = [
      {
        id: 1,
        eventId: 1,
        eventName: 'Tech Innovation Summit',
        club: 'Tech Club',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        photos: 15,
        coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        views: 245,
        description: 'Annual technology conference with amazing speakers'
      },
      {
        id: 2,
        eventId: 2,
        eventName: 'Music Festival 2024',
        club: 'Music Society',
        date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        photos: 12,
        coverImage: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800',
        views: 312,
        description: 'Annual music festival featuring campus bands'
      },
      {
        id: 3,
        eventId: 3,
        eventName: 'Sports Day',
        club: 'Sports Club',
        date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
        photos: 8,
        coverImage: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
        views: 189,
        description: 'Campus sports competition'
      },
      {
        id: 4,
        eventId: 4,
        eventName: 'Art Exhibition',
        club: 'Arts Club',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        photos: 10,
        coverImage: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
        views: 156,
        description: 'Student art showcase'
      }
    ];

    localStorage.setItem('galleryAlbums', JSON.stringify(sampleAlbums));
    return sampleAlbums;
  };

  const loadGalleryAlbums = () => {
    const allAlbums = getGalleryAlbums();
    setAlbums(allAlbums);
  };

  const saveAlbums = (updatedAlbums) => {
    localStorage.setItem('galleryAlbums', JSON.stringify(updatedAlbums));
    setAlbums(updatedAlbums);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Apply filters
  const getFilteredAlbums = () => {
    let filtered = [...albums];

    // Sort based on filter
    if (filter === 'recent') {
      filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (filter === 'popular') {
      filtered.sort((a, b) => b.views - a.views);
    }

    // Filter by club
    if (clubFilter && clubFilter !== 'all') {
      filtered = filtered.filter(album => 
        album.club.toLowerCase().includes(clubFilter.toLowerCase())
      );
    }

    return filtered;
  };

  const openAlbum = (album) => {
    // Increment views
    const updatedAlbums = albums.map(a => 
      a.id === album.id ? { ...a, views: a.views + 1 } : a
    );
    saveAlbums(updatedAlbums);

    setSelectedAlbum(album);
    setCurrentPhotoIndex(0);
    setIsPhotoViewerOpen(true);
  };

  const generateAlbumPhotos = (album) => {
    const baseImages = [
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800',
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
      'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800',
      'https://images.unsplash.com/photo-1492684223066-e9e4aab4d25e?w=800',
      'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800',
      'https://images.unsplash.com/photo-1501238295340-c810d3c156da?w=800'
    ];

    const photos = [];
    for (let i = 0; i < Math.min(album.photos, 10); i++) {
      photos.push({
        url: baseImages[i % baseImages.length],
        title: `${album.eventName} - Photo ${i + 1}`,
        description: album.description || `Captured during ${album.eventName} on ${formatDate(album.date)}`
      });
    }

    return photos;
  };

  const handleUploadClick = () => {
    if (!user) {
      alert('Please login to upload photos!');
      navigate('/login');
      return;
    }

    if (user.role !== 'organizer') {
      alert('Only organizers can upload photos!');
      return;
    }

    setIsUploadModalOpen(true);
  };

  const handleUploadSuccess = () => {
    setIsUploadModalOpen(false);
    loadGalleryAlbums();
  };

  const filteredAlbums = getFilteredAlbums();

  return (
    <Layout>
      <section className="gallery-page" style={{ padding: 'calc(4rem + 60px) 2rem 4rem' }}>
        <div className="container">
          {/* Back Button */}
          <div style={{ marginBottom: '1.5rem' }}>
            <button className="btn btn-outline" onClick={() => navigate(-1)}>
              <i className="fas fa-arrow-left"></i> Back
            </button>
          </div>

          {/* Page Header */}
          <div className="page-header" style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '2rem'
          }}>
            <h1>Event Gallery</h1>
            {user && user.role === 'organizer' && (
              <button className="btn btn-primary" onClick={handleUploadClick}>
                <i className="fas fa-upload"></i> Upload Photos
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="filters-bar" style={{
            display: 'flex',
            gap: '2rem',
            alignItems: 'center',
            marginBottom: '2rem',
            padding: '1rem',
            background: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <div className="filter-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Filter by:</label>
              <select 
                id="galleryFilter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={{
                  padding: '0.5rem 1rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '6px',
                  backgroundColor: 'white'
                }}
              >
                <option value="recent">Recent</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
            <div className="filter-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Club:</label>
              <select 
                id="clubFilterGallery"
                value={clubFilter}
                onChange={(e) => setClubFilter(e.target.value)}
                style={{
                  padding: '0.5rem 1rem',
                  border: '2px solid var(--border-color)',
                  borderRadius: '6px',
                  backgroundColor: 'white'
                }}
              >
                <option value="all">All Clubs</option>
                <option value="tech">Tech Club</option>
                <option value="music">Music Society</option>
                <option value="sports">Sports Club</option>
                <option value="arts">Arts Club</option>
              </select>
            </div>
            <div style={{ marginLeft: 'auto', color: 'var(--text-secondary)' }}>
              {filteredAlbums.length} album{filteredAlbums.length !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Gallery Albums */}
          <div className="gallery-albums" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '2rem',
            marginBottom: '3rem'
          }}>
            {filteredAlbums.length === 0 ? (
              <div style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '4rem 2rem',
                background: 'white',
                borderRadius: '12px',
                border: '2px dashed var(--border-color)'
              }}>
                <i className="fas fa-images" style={{ fontSize: '3rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}></i>
                <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No albums found</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                  Try changing your filters or upload photos from past events
                </p>
                {user && user.role === 'organizer' && (
                  <button className="btn btn-primary" onClick={handleUploadClick}>
                    <i className="fas fa-upload"></i> Upload Photos
                  </button>
                )}
              </div>
            ) : (
              filteredAlbums.map(album => (
                <div 
                  key={album.id}
                  className="album-card"
                  onClick={() => openAlbum(album)}
                  style={{
                    background: 'white',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ position: 'relative', paddingBottom: '66.67%', overflow: 'hidden' }}>
                    <img 
                      src={album.coverImage} 
                      alt={album.eventName}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.3s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '1rem',
                      right: '1rem',
                      background: 'rgba(0,0,0,0.7)',
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '4px',
                      fontSize: '0.875rem'
                    }}>
                      <i className="fas fa-images" style={{ marginRight: '0.25rem' }}></i>
                      {album.photos}
                    </div>
                  </div>
                  <div style={{ padding: '1.5rem' }}>
                    <h3 style={{ 
                      margin: '0 0 0.5rem 0', 
                      fontSize: '1.25rem',
                      color: 'var(--text-primary)'
                    }}>
                      {album.eventName}
                    </h3>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.5rem',
                      color: 'var(--text-secondary)',
                      fontSize: '0.875rem'
                    }}>
                      <i className="fas fa-users"></i>
                      <span>{album.club}</span>
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '1rem',
                      paddingTop: '1rem',
                      borderTop: '1px solid var(--border-color)'
                    }}>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        <i className="fas fa-calendar" style={{ marginRight: '0.25rem' }}></i>
                        {formatDate(album.date)}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        <i className="fas fa-eye" style={{ marginRight: '0.25rem' }}></i>
                        {album.views}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Stats */}
          {filteredAlbums.length > 0 && (
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              marginTop: '2rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.5rem'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                  {filteredAlbums.length}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Albums</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                  {filteredAlbums.reduce((sum, album) => sum + album.photos, 0)}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Photos</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                  {Math.max(...filteredAlbums.map(a => a.views))}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Most Views</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                  {filteredAlbums.length > 0 ? 
                    formatDate(filteredAlbums.reduce((latest, album) => 
                      new Date(album.date) > new Date(latest) ? album.date : latest, 
                      filteredAlbums[0].date
                    )) : 'N/A'
                  }
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Latest Event</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Photo Viewer Modal */}
      {isPhotoViewerOpen && selectedAlbum && (
        <PhotoViewer
          album={selectedAlbum}
          currentIndex={currentPhotoIndex}
          onClose={() => setIsPhotoViewerOpen(false)}
          onPrevious={() => setCurrentPhotoIndex(prev => Math.max(0, prev - 1))}
          onNext={() => setCurrentPhotoIndex(prev => 
            Math.min(generateAlbumPhotos(selectedAlbum).length - 1, prev + 1)
          )}
        />
      )}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <UploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onSuccess={handleUploadSuccess}
        />
      )}
    </Layout>
  );
};

export default Gallery;