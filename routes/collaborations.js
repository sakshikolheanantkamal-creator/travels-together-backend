const express = require('express');
const router = express.Router();
const { getDataController, updateDataController } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getDataController('collaborations'));
router.put('/', protect, updateDataController('collaborations'));

module.exports = router;
