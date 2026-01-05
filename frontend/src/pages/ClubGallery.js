// src/pages/Gallery.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhotoViewer from '../components/Gallery/PhotoViewer';
import UploadModal from '../components/Gallery/UploadModal';

const Gallery = () => {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState([]);
  const [galleryFilter, setGalleryFilter] = useState('recent');
  const [clubFilter, setClubFilter] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [clubs, setClubs] = useState([]);
  const [uploadClub, setUploadClub] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadPreview, setUploadPreview] = useState([]);

  // Load initial data
  useEffect(() => {
    // This would come from your backend service
    const loadGalleryData = async () => {
      try {
        // Replace with actual API call
        const albumsData = [
          {
            id: 1,
            title: "Annual Tech Fest 2024",
            club: "Tech Club",
            thumbnail: "/images/gallery/tech-fest.jpg",
            photoCount: 42,
            uploadDate: "2024-03-15",
            description: "Photos from our annual tech festival"
          },
          {
            id: 2,
            title: "Spring Music Concert",
            club: "Music Society",
            thumbnail: "/images/gallery/music-concert.jpg",
            photoCount: 28,
            uploadDate: "2024-03-10",
            description: "Spring semester music performance"
          },
          {
            id: 3,
            title: "Sports Tournament Finals",
            club: "Sports Club",
            thumbnail: "/images/gallery/sports-tournament.jpg",
            photoCount: 35,
            uploadDate: "2024-03-05",
            description: "Annual sports championship"
          },
          {
            id: 4,
            title: "Art Exhibition",
            club: "Arts Club",
            thumbnail: "/images/gallery/art-exhibition.jpg",
            photoCount: 52,
            uploadDate: "2024-02-28",
            description: "Student art showcase"
          },
          {
            id: 5,
            title: "Debate Championship",
            club: "Debate Society",
            thumbnail: "/images/gallery/debate.jpg",
            photoCount: 18,
            uploadDate: "2024-02-20",
            description: "Inter-college debate competition"
          },
          {
            id: 6,
            title: "Hackathon Winners",
            club: "Tech Club",
            thumbnail: "/images/gallery/hackathon.jpg",
            photoCount: 24,
            uploadDate: "2024-02-15",
            description: "24-hour coding marathon"
          }
        ];

        const clubOptions = [
          { id: 'tech', name: 'Tech Club' },
          { id: 'music', name: 'Music Society' },
          { id: 'sports', name: 'Sports Club' },
          { id: 'arts', name: 'Arts Club' },
          { id: 'debate', name: 'Debate Society' }
        ];

        setAlbums(albumsData);
        setClubs(clubOptions);
      } catch (error) {
        console.error('Error loading gallery data:', error);
      }
    };

    loadGalleryData();
  }, []);

  // Filter albums based on selections
  const filteredAlbums = albums.filter(album => {
    if (clubFilter === 'all') return true;
    return album.club.toLowerCase().includes(clubFilter.toLowerCase());
  });

  // Sort albums based on filter
  const sortedAlbums = [...filteredAlbums].sort((a, b) => {
    if (galleryFilter === 'recent') {
      return new Date(b.uploadDate) - new Date(a.uploadDate);
    } else if (galleryFilter === 'popular') {
      return b.photoCount - a.photoCount;
    }
    return 0;
  });

  const handlePhotoClick = (album, photoIndex = 0) => {
    setSelectedPhoto({
      title: album.title,
      description: album.description,
      imageUrl: album.thumbnail,
      club: album.club,
      date: album.uploadDate,
      albumId: album.id
    });
    setCurrentIndex(photoIndex);
    setShowPhotoViewer(true);
  };

  const handlePreviousPhoto = () => {
    const albumIndex = albums.findIndex(a => a.id === selectedPhoto?.albumId);
    if (albumIndex > 0) {
      const prevAlbum = albums[albumIndex - 1];
      setSelectedPhoto({
        title: prevAlbum.title,
        description: prevAlbum.description,
        imageUrl: prevAlbum.thumbnail,
        club: prevAlbum.club,
        date: prevAlbum.uploadDate,
        albumId: prevAlbum.id
      });
      setCurrentIndex(albumIndex - 1);
    }
  };

  const handleNextPhoto = () => {
    const albumIndex = albums.findIndex(a => a.id === selectedPhoto?.albumId);
    if (albumIndex < albums.length - 1) {
      const nextAlbum = albums[albumIndex + 1];
      setSelectedPhoto({
        title: nextAlbum.title,
        description: nextAlbum.description,
        imageUrl: nextAlbum.thumbnail,
        club: nextAlbum.club,
        date: nextAlbum.uploadDate,
        albumId: nextAlbum.id
      });
      setCurrentIndex(albumIndex + 1);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
    
    // Create preview URLs
    const previews = files.map(file => ({
      name: file.name,
      url: URL.createObjectURL(file),
      size: file.size
    }));
    setUploadPreview(previews);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    
    if (!uploadClub || selectedFiles.length === 0) {
      alert('Please select a club and at least one photo');
      return;
    }

    try {
      // This would be your actual upload logic
      const formData = new FormData();
      formData.append('clubId', uploadClub);
      selectedFiles.forEach(file => {
        formData.append('photos', file);
      });

      // Replace with actual API call
      // const response = await fetch('/api/gallery/upload', {
      //   method: 'POST',
      //   body: formData
      // });

      // Simulate upload
      console.log('Uploading photos:', {
        club: uploadClub,
        files: selectedFiles.length
      });

      // Clear form
      setUploadClub('');
      setSelectedFiles([]);
      setUploadPreview([]);
      setShowUploadModal(false);
      
      // Refresh albums
      // await loadGalleryData();
      
      alert('Photos uploaded successfully!');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    }
  };

  const openFileDialog = () => {
    document.getElementById('photoFiles').click();
  };

  return (
    <>
      <div style={{ marginBottom: '1.5rem' }}>
        <button 
          className="btn btn-outline" 
          onClick={() => navigate(-1)}
        >
          <i className="fas fa-arrow-left"></i> Back
        </button>
      </div>

      <div className="page-header">
        <h1>Club Gallery</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowUploadModal(true)}
        >
          <i className="fas fa-upload"></i> Upload Photos
        </button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Filter by:</label>
          <select 
            id="galleryFilter"
            value={galleryFilter}
            onChange={(e) => setGalleryFilter(e.target.value)}
          >
            <option value="recent">Recent</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Club:</label>
          <select 
            id="clubFilterGallery"
            value={clubFilter}
            onChange={(e) => setClubFilter(e.target.value)}
          >
            <option value="all">All Clubs</option>
            {clubs.map(club => (
              <option key={club.id} value={club.id.toLowerCase()}>
                {club.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Gallery Albums */}
      <div className="gallery-albums">
        {sortedAlbums.length > 0 ? (
          sortedAlbums.map(album => (
            <div key={album.id} className="album-card" onClick={() => handlePhotoClick(album)}>
              <div className="album-thumbnail">
                <img 
                  src={album.thumbnail} 
                  alt={album.title}
                  onError={(e) => {
                    e.target.src = '/images/placeholder.jpg';
                  }}
                />
                <div className="album-overlay">
                  <span className="photo-count">
                    <i className="fas fa-image"></i> {album.photoCount} photos
                  </span>
                </div>
              </div>
              <div className="album-info">
                <h3>{album.title}</h3>
                <p className="album-club">
                  <i className="fas fa-users"></i> {album.club}
                </p>
                <p className="album-date">
                  <i className="far fa-calendar"></i> {new Date(album.uploadDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <i className="fas fa-images fa-3x"></i>
            <h3>No albums found</h3>
            <p>No gallery albums available for the selected filters</p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <UploadModal
          onClose={() => {
            setShowUploadModal(false);
            setUploadClub('');
            setSelectedFiles([]);
            setUploadPreview([]);
          }}
          clubs={clubs}
          uploadClub={uploadClub}
          setUploadClub={setUploadClub}
          selectedFiles={selectedFiles}
          handleFileSelect={handleFileSelect}
          uploadPreview={uploadPreview}
          handleUploadSubmit={handleUploadSubmit}
          openFileDialog={openFileDialog}
        />
      )}

      {/* Photo Viewer Modal */}
      {showPhotoViewer && selectedPhoto && (
        <PhotoViewer
          photo={selectedPhoto}
          currentIndex={currentIndex}
          totalCount={albums.length}
          onClose={() => setShowPhotoViewer(false)}
          onPrevious={handlePreviousPhoto}
          onNext={handleNextPhoto}
        />
      )}
    </>
  );
};

export default Gallery;