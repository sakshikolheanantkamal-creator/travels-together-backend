const express = require('express');
const router = express.Router();
const { getDataController, updateDataController } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getDataController('media'));
router.put('/', protect, updateDataController('media'));

module.exports = router;