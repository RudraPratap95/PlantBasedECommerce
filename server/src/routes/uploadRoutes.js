const express = require('express');
const router = express.Router();
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');
const ApiResponse = require('../utils/ApiResponse');
const { verifyJWT } = require('../middleware/auth');

// Configure Cloudinary storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const isPdf = file.mimetype === 'application/pdf' || file.originalname.endsWith('.pdf');
    return {
      folder: 'nursery-app',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
      resource_type: isPdf ? 'raw' : 'image',
      ...(isPdf ? {} : { transformation: [{ width: 1000, height: 1000, crop: 'limit' }] })
    };
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only image and PDF files are allowed!'), false);
  }
};

// Upload middleware
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

// Upload single image
router.post('/single', verifyJWT, upload.single('image'), (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json(new ApiResponse(400, null, 'No file uploaded'));
    }

    const imageData = {
      url: req.file.path,
      publicId: req.file.filename
    };

    res.status(200).json(new ApiResponse(200, imageData, 'Image uploaded successfully'));
  } catch (error) {
    next(error);
  }
});

// Upload multiple images
router.post('/multiple', verifyJWT, upload.array('images', 5), (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json(new ApiResponse(400, null, 'No files uploaded'));
    }

    const imagesData = req.files.map(file => ({
      url: file.path,
      publicId: file.filename
    }));

    res.status(200).json(new ApiResponse(200, imagesData, 'Images uploaded successfully'));
  } catch (error) {
    next(error);
  }
});

// Delete image
router.delete('/:publicId', verifyJWT, async (req, res, next) => {
  try {
    const { publicId } = req.params;

    if (!publicId) {
      return res.status(400).json(new ApiResponse(400, null, 'Public ID is required'));
    }

    const decodedPublicId = decodeURIComponent(publicId);
    await cloudinary.uploader.destroy(decodedPublicId);

    res.status(200).json(new ApiResponse(200, null, 'Image deleted successfully'));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
