const cloudinary = require('../config/cloudinary');

/**
 * Upload a single image to Cloudinary
 */
const uploadSingleImage = async (file, folder = 'general') => {
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: `nursery-app/${folder}`,
      transformation: [{ width: 1000, height: 1000, crop: 'limit' }]
    });

    return {
      url: result.secure_url,
      publicId: result.public_id
    };
  } catch (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }
};

/**
 * Upload multiple images to Cloudinary
 */
const uploadMultipleImages = async (files, folder = 'general') => {
  try {
    const uploadPromises = files.map(file => uploadSingleImage(file, folder));
    return await Promise.all(uploadPromises);
  } catch (error) {
    throw new Error(`Multiple image upload failed: ${error.message}`);
  }
};

/**
 * Delete an image from Cloudinary
 */
const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    throw new Error(`Image deletion failed: ${error.message}`);
  }
};

/**
 * Delete multiple images from Cloudinary
 */
const deleteMultipleImages = async (publicIds) => {
  try {
    const deletePromises = publicIds.map(id => deleteImage(id));
    return await Promise.all(deletePromises);
  } catch (error) {
    throw new Error(`Multiple image deletion failed: ${error.message}`);
  }
};

/**
 * Get optimized image URL
 */
const getOptimizedUrl = (publicId, options = {}) => {
  const { width = 800, height = 800, quality = 'auto' } = options;

  return cloudinary.url(publicId, {
    transformation: [
      { width, height, crop: 'limit' },
      { quality, fetch_format: 'auto' }
    ]
  });
};

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
  deleteImage,
  deleteMultipleImages,
  getOptimizedUrl
};
