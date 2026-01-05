// src/data/galleryService.js
class GalleryService {
  constructor() {
    this.STORAGE_KEY = 'galleryAlbums';
  }

  getAlbums() {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return [];
  }

  saveAlbums(albums) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(albums));
  }

  addAlbum(album) {
    const albums = this.getAlbums();
    albums.push(album);
    this.saveAlbums(albums);
    return albums;
  }

  updateAlbum(albumId, updates) {
    const albums = this.getAlbums();
    const index = albums.findIndex(a => a.id === albumId);
    
    if (index !== -1) {
      albums[index] = { ...albums[index], ...updates };
      this.saveAlbums(albums);
    }
    
    return albums;
  }

  incrementViews(albumId) {
    const albums = this.getAlbums();
    const album = albums.find(a => a.id === albumId);
    
    if (album) {
      album.views = (album.views || 0) + 1;
      this.saveAlbums(albums);
    }
    
    return albums;
  }

  getFilteredAlbums(filters = {}) {
    let albums = this.getAlbums();

    // Apply sorting
    if (filters.sortBy === 'recent') {
      albums.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (filters.sortBy === 'popular') {
      albums.sort((a, b) => (b.views || 0) - (a.views || 0));
    }

    // Apply club filter
    if (filters.club && filters.club !== 'all') {
      albums = albums.filter(album => 
        album.club.toLowerCase().includes(filters.club.toLowerCase())
      );
    }

    return albums;
  }

  getAlbumStats() {
    const albums = this.getAlbums();
    
    return {
      totalAlbums: albums.length,
      totalPhotos: albums.reduce((sum, album) => sum + (album.photos || 0), 0),
      totalViews: albums.reduce((sum, album) => sum + (album.views || 0), 0),
      latestAlbum: albums.length > 0 ? 
        albums.reduce((latest, album) => 
          new Date(album.date) > new Date(latest.date) ? album : latest
        ) : null
    };
  }
}

export const galleryService = new GalleryService();