const express = require('express');
const router = express.Router();
const aboutController = require('../controllers/aboutController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', aboutController.getAbout);
router.put('/', protect, aboutController.updateAbout);

module.exports = router;
