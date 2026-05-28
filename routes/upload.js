const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { upload, cloudinary } = require('../config/cloudinary');
const multer = require('multer');

// Upload single image to Cloudinary
router.post('/', protect, (req, res, next) => {
  upload.single('image')(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      // A Multer error occurred when uploading.
      return res.status(400).json({ message: `Multer Error: ${err.message}` });
    } else if (err) {
      // An unknown error occurred when uploading.
      return res.status(500).json({ message: `Upload Error: ${err.message || err}` });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    res.json({
      message: 'Image uploaded successfully',
      url: req.file.path, // Cloudinary URL
      publicId: req.file.filename // Cloudinary public ID for deletion
    });
  });
});

// Upload multiple images to Cloudinary
router.post('/multiple', protect, (req, res, next) => {
  upload.array('images', 10)(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: `Multer Error: ${err.message}` });
    } else if (err) {
      return res.status(500).json({ message: `Upload Error: ${err.message || err}` });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }
    
    const uploadedFiles = req.files.map(file => ({
      url: file.path,
      publicId: file.filename
    }));

    res.json({
      message: 'Images uploaded successfully',
      files: uploadedFiles
    });
  });
});

// Delete image from Cloudinary
router.delete('/:publicId', protect, async (req, res) => {
  try {
    const { publicId } = req.params;
    
    // Delete from Cloudinary
    const result = await cloudinary.uploader.destroy(`travels-together/${publicId}`);
    
    if (result.result === 'ok') {
      res.json({ message: 'Image deleted successfully' });
    } else {
      res.status(404).json({ message: 'Image not found' });
    }
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Error deleting image', error: error.message });
  }
});

module.exports = router;
