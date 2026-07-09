const BASE_URL = `${import.meta.env.VITE_SERVER_URL}/api`;

const uploadService = {
  /**
   * Upload single image
   */
  uploadSingleImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = localStorage.getItem("token");
    const response = await fetch(`${BASE_URL}/upload/single`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Upload failed');
    }

    return await response.json();
  },

  /**
   * Upload multiple images
   */
  uploadMultipleImages: async (files) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });

    const token = localStorage.getItem("token");
    const response = await fetch(`${BASE_URL}/upload/multiple`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Upload failed');
    }

    return await response.json();
  },

  /**
   * Delete image
   */
  deleteImage: async (publicId) => {
    const encodedPublicId = encodeURIComponent(publicId);
    const token = localStorage.getItem("token");

    const response = await fetch(`${BASE_URL}/upload/${encodedPublicId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Delete failed');
    }

    return await response.json();
  }
};

export default uploadService;
