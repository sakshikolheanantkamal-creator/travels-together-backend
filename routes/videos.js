const express = require('express');
const router = express.Router();
const { getDataController, updateDataController } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getDataController('videos'));
router.put('/', protect, updateDataController('videos'));

module.exports = router;
