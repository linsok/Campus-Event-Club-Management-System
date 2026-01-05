// src/components/Gallery/UploadModal.jsx
import React, { useState, useEffect } from 'react';

const UploadModal = ({ isOpen, onClose, onSuccess }) => {
  const [selectedEvent, setSelectedEvent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [events, setEvents] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  // Load events for dropdown
  useEffect(() => {
    const loadEvents = () => {
      const storedEvents = JSON.parse(localStorage.getItem('events') || '[]');
      const today = new Date();
      
      // Get past events only
      const pastEvents = storedEvents.filter(event => new Date(event.date) < today);
      setEvents(pastEvents);
    };

    loadEvents();
  }, []);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);

    // Generate previews
    const newPreviews = [];
    files.slice(0, 10).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          newPreviews.push(e.target.result);
          if (newPreviews.length === Math.min(files.length, 10)) {
            setPreviews([...newPreviews]);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedEvent) {
      alert('Please select an event!');
      return;
    }

    if (selectedFiles.length === 0) {
      alert('Please select photos to upload!');
      return;
    }

    setIsUploading(true);

    // Simulate upload delay
    setTimeout(() => {
      const event = events.find(e => e.id === parseInt(selectedEvent));
      if (!event) {
        setIsUploading(false);
        return;
      }

      // Update albums
      const albums = JSON.parse(localStorage.getItem('galleryAlbums') || '[]');
      let album = albums.find(a => a.eventId === event.id);

      if (album) {
        album.photos += selectedFiles.length;
      } else {
        album = {
          id: Date.now(),
          eventId: event.id,
          eventName: event.title,
          club: event.club,
          date: event.date,
          photos: selectedFiles.length,
          coverImage: event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
          views: 0,
          description: `Photos from ${event.title}`
        };
        albums.push(album);
      }

      localStorage.setItem('galleryAlbums', JSON.stringify(albums));
      
      setIsUploading(false);
      alert(`Successfully uploaded ${selectedFiles.length} photos!`);
      onSuccess();
    }, 1500);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 9998,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '600px',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <i className="fas fa-upload" style={{ color: 'var(--primary-color)' }}></i>
            Upload Event Photos
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'var(--text-secondary)'
            }}
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
          {/* Event Selection */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="uploadEvent" style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '600',
              color: 'var(--text-primary)'
            }}>
              Select Event *
            </label>
            <select
              id="uploadEvent"
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid var(--border-color)',
                borderRadius: '8px',
                backgroundColor: 'white',
                fontSize: '1rem'
              }}
            >
              <option value="">Choose an event</option>
              {events.map(event => (
                <option key={event.id} value={event.id}>
                  {event.title} - {formatDate(event.date)}
                </option>
              ))}
            </select>
          </div>

          {/* File Upload */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '600',
              color: 'var(--text-primary)'
            }}>
              Upload Photos *
            </label>
            <div
              onClick={() => document.getElementById('fileInput').click()}
              style={{
                border: '2px dashed var(--border-color)',
                borderRadius: '8px',
                padding: '2rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                backgroundColor: selectedFiles.length > 0 ? 'var(--light-bg)' : 'transparent',
                ':hover': {
                  borderColor: 'var(--primary-color)'
                }
              }}
            >
              <i className="fas fa-images" style={{
                fontSize: '2.5rem',
                color: 'var(--text-secondary)',
                marginBottom: '1rem'
              }}></i>
              <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>
                Drag & drop photos here or click to browse
              </p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={(e) => {
                  e.stopPropagation();
                  document.getElementById('fileInput').click();
                }}
              >
                Choose Files
              </button>
            </div>
            <input
              type="file"
              id="fileInput"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            
            {/* File info */}
            {selectedFiles.length > 0 && (
              <div style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
                <i className="fas fa-info-circle" style={{ marginRight: '0.5rem' }}></i>
                {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
                {selectedFiles.length > 10 && (
                  <span style={{ marginLeft: '0.5rem', color: 'var(--warning-color)' }}>
                    (Only first 10 files will be processed)
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Preview */}
          {previews.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: 'var(--text-primary)'
              }}>
                Preview
              </label>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                gap: '0.5rem',
                maxHeight: '200px',
                overflowY: 'auto',
                padding: '0.5rem',
                border: '1px solid var(--border-color)',
                borderRadius: '8px'
              }}>
                {previews.map((preview, index) => (
                  <img
                    key={index}
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    style={{
                      width: '100%',
                      aspectRatio: '1',
                      objectFit: 'cover',
                      borderRadius: '4px'
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '1rem',
            marginTop: '2rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border-color)'
          }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              disabled={isUploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <i className="fas fa-spinner fa-spin" style={{ marginRight: '0.5rem' }}></i>
                  Uploading...
                </>
              ) : (
                <>
                  <i className="fas fa-upload" style={{ marginRight: '0.5rem' }}></i>
                  Upload
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;