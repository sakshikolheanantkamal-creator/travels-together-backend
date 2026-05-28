const express = require('express');
const router = express.Router();
const postAdmitController = require('../controllers/postAdmitController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', postAdmitController.addLead);
router.get('/', protect, postAdmitController.getLeads);
router.delete('/:id', protect, postAdmitController.deleteLead);

module.exports = router;
