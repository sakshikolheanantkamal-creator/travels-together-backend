const express = require('express');
const router = express.Router();
const newsletterController = require('../controllers/newsletterController');
const { protect } = require('../middleware/authMiddleware');

// Public route - subscribe to newsletter
router.post('/subscribe', newsletterController.subscribe);

// Protected routes - admin only
router.get('/', protect, newsletterController.getSubscribers);
router.delete('/:id', protect, newsletterController.deleteSubscriber);

module.exports = router;
