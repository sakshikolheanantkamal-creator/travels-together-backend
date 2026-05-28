const express = require('express');
const router = express.Router();
const guideController = require('../controllers/guideController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', guideController.getAllGuides);
router.get('/:idOrSlug', guideController.getGuideBySlugOrId);

// Admin routes
router.post('/', protect, guideController.createGuide);
router.put('/', protect, guideController.updateAllGuides);
router.put('/:id', protect, guideController.updateGuide);
router.delete('/:id', protect, guideController.deleteGuide);

module.exports = router;
