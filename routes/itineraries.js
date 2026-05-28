const express = require('express');
const router = express.Router();
const itineraryController = require('../controllers/itineraryController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', itineraryController.getAllItineraries);
router.get('/:idOrSlug', itineraryController.getItineraryBySlugOrId);

// Admin routes
router.post('/', protect, itineraryController.createItinerary);
router.put('/', protect, itineraryController.updateAllItineraries);
router.put('/:id', protect, itineraryController.updateItinerary);
router.delete('/:id', protect, itineraryController.deleteItinerary);

module.exports = router;
