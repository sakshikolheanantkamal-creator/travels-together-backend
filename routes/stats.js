const express = require('express');
const router = express.Router();
const { getDataController, updateDataController } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getDataController('stats'));
router.put('/', protect, updateDataController('stats'));

module.exports = router;
