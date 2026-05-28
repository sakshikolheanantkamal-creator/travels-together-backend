const express = require('express');
const router = express.Router();
const { getDataController, updateDataController } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getDataController('homepage'));
router.put('/', protect, updateDataController('homepage'));

module.exports = router;
