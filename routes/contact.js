const express = require('express');
const router = express.Router();
const { 
  submitContact, 
  getContacts, 
  deleteContact, 
  updateContactStatus 
} = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');

// Public route - submit contact form
router.post('/', submitContact);

// Protected routes - admin only
router.get('/', protect, getContacts);
router.delete('/:id', protect, deleteContact);
router.put('/:id/status', protect, updateContactStatus);

module.exports = router;
