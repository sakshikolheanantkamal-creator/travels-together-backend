const express = require('express');
const router = express.Router();
const { getDataController, updateDataController } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getDataController('gallery'));
router.put('/', protect, updateDataController('gallery'));

module.exports = router;
