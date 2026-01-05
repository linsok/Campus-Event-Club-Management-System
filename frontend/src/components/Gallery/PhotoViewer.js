// src/components/Gallery/PhotoViewer.jsx
import React, { useEffect, useCallback } from 'react';

const PhotoViewer = ({ album, currentIndex, onClose, onPrevious, onNext }) => {
  const photos = generateAlbumPhotos(album);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft') onPrevious();
    if (e.key === 'ArrowRight') onNext();
  }, [onClose, onPrevious, onNext]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [handleKeyDown]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!photos.length) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {/* Close button */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: '1rem',
          right: '1rem',
          background: 'rgba(255, 255, 255, 0.1)',
          border: 'none',
          color: 'white',
          fontSize: '1.5rem',
          width: '2.5rem',
          height: '2.5rem',
          borderRadius: '50%',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        &times;
      </button>

      {/* Previous button */}
      {currentIndex > 0 && (
        <button
          onClick={onPrevious}
          style={{
            position: 'absolute',
            left: '1rem',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            color: 'white',
            fontSize: '1.5rem',
            width: '3rem',
            height: '3rem',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className="fas fa-chevron-left"></i>
        </button>
      )}

      {/* Main content */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        maxWidth: '90%',
        maxHeight: '90%'
      }}>
        <img
          src={photos[currentIndex].url}
          alt={photos[currentIndex].title}
          style={{
            maxWidth: '100%',
            maxHeight: '70vh',
            objectFit: 'contain',
            borderRadius: '8px',
            marginBottom: '1rem'
          }}
        />
        
        <div style={{
          color: 'white',
          textAlign: 'center',
          maxWidth: '600px'
        }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem' }}>
            {photos[currentIndex].title}
          </h3>
          <p style={{ margin: '0 0 0.5rem 0', opacity: 0.8 }}>
            {photos[currentIndex].description}
          </p>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            <div style={{ fontSize: '0.875rem', opacity: 0.7 }}>
              <i className="fas fa-images" style={{ marginRight: '0.25rem' }}></i>
              Photo {currentIndex + 1} of {photos.length}
            </div>
            <div style={{ fontSize: '0.875rem', opacity: 0.7 }}>
              <i className="fas fa-calendar" style={{ marginRight: '0.25rem' }}></i>
              {formatDate(album.date)}
            </div>
            <div style={{ fontSize: '0.875rem', opacity: 0.7 }}>
              <i className="fas fa-users" style={{ marginRight: '0.25rem' }}></i>
              {album.club}
            </div>
          </div>
        </div>
      </div>

      {/* Next button */}
      {currentIndex < photos.length - 1 && (
        <button
          onClick={onNext}
          style={{
            position: 'absolute',
            right: '1rem',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            color: 'white',
            fontSize: '1.5rem',
            width: '3rem',
            height: '3rem',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className="fas fa-chevron-right"></i>
        </button>
      )}

      {/* Thumbnails */}
      <div style={{
        position: 'absolute',
        bottom: '1rem',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        gap: '0.5rem',
        padding: '0 1rem',
        overflowX: 'auto'
      }}>
        {photos.map((photo, index) => (
          <button
            key={index}
            onClick={() => {
              // This would require a setCurrentIndex function passed as prop
              // For simplicity, we'll use the parent component to handle this
              // You might need to refactor to pass a setIndex function
            }}
            style={{
              width: '4rem',
              height: '4rem',
              border: index === currentIndex ? '2px solid var(--primary-color)' : '2px solid transparent',
              borderRadius: '4px',
              overflow: 'hidden',
              cursor: 'pointer',
              background: 'none',
              padding: 0
            }}
          >
            <img
              src={photo.url}
              alt={`Thumbnail ${index + 1}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

// Helper function to generate photos (same as in Gallery.jsx)
const generateAlbumPhotos = (album) => {
  const baseImages = [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800',
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800',
  ];

  const photos = [];
  for (let i = 0; i < Math.min(album.photos, 10); i++) {
    photos.push({
      url: baseImages[i % baseImages.length],
      title: `${album.eventName} - Photo ${i + 1}`,
      description: album.description || `Captured during ${album.eventName}`
    });
  }

  return photos;
};

export default PhotoViewer;