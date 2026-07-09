const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const AppError = require('../utils/AppError');
const uploadService = require('../services/uploadService');

/**
 * Upload single image
 * POST /api/upload/single
 */
const uploadSingle = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No file uploaded', 400);
  }

  const imageData = {
    url: req.file.path,
    publicId: req.file.filename
  };

  res.status(200).json(
    new ApiResponse(200, imageData, 'Image uploaded successfully')
  );
});

/**
 * Upload multiple images
 * POST /api/upload/multiple
 */
const uploadMultiple = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError('No files uploaded', 400);
  }

  const imagesData = req.files.map(file => ({
    url: file.path,
    publicId: file.filename
  }));

  res.status(200).json(
    new ApiResponse(200, imagesData, 'Images uploaded successfully')
  );
});

/**
 * Delete image
 * DELETE /api/upload/:publicId
 */
const deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.params;

  if (!publicId) {
    throw new AppError('Public ID is required', 400);
  }

  // Replace URL-encoded slashes back to actual slashes
  const decodedPublicId = decodeURIComponent(publicId);

  await uploadService.deleteImage(decodedPublicId);

  res.status(200).json(
    new ApiResponse(200, null, 'Image deleted successfully')
  );
});

module.exports = {
  uploadSingle,
  uploadMultiple,
  deleteImage
};
