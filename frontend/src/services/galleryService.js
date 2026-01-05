import api from './api';

export const galleryService = {
  // Get gallery albums
  getAlbums: async (params = {}) => {
    try {
      const response = await api.get('/gallery/albums/', { params });
      return response.data;
    } catch (error) {
      console.error('Error getting albums:', error);
      return [];
    }
  },
  
  // Get album photos
  getAlbumPhotos: async (albumId) => {
    try {
      const response = await api.get(`/gallery/albums/${albumId}/photos/`);
      return response.data;
    } catch (error) {
      console.error('Error getting photos:', error);
      return [];
    }
  },
  
  // Create album
  createAlbum: async (albumData) => {
    try {
      const response = await api.post('/gallery/albums/', albumData);
      return { success: true, album: response.data };
    } catch (error) {
      console.error('Error creating album:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Album creation failed' 
      };
    }
  },
  
  // Upload photo
  uploadPhoto: async (albumId, imageFile) => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('album_id', albumId);
      
      const response = await api.post(`/gallery/albums/${albumId}/photos/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return { success: true, photo: response.data };
    } catch (error) {
      console.error('Error uploading photo:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Photo upload failed' 
      };
    }
  },
  
  // Like photo
  likePhoto: async (photoId) => {
    try {
      const response = await api.post(`/gallery/photos/${photoId}/like/`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error liking photo:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Like failed' 
      };
    }
  },
  
  // Add comment
  addComment: async (photoId, comment) => {
    try {
      const response = await api.post(`/gallery/photos/${photoId}/comments/`, {
        comment
      });
      return { success: true, comment: response.data };
    } catch (error) {
      console.error('Error adding comment:', error.response?.data || error.message);
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Comment failed' 
      };
    }
  }
};

export default galleryService;