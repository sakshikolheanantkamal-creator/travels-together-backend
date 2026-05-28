const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', blogController.getAllBlogs);
router.get('/:idOrSlug', blogController.getBlogBySlugOrId);

// Admin routes
router.post('/', protect, blogController.createBlog);
router.put('/', protect, blogController.updateAllBlogs);
router.put('/:id', protect, blogController.updateBlog);
router.delete('/:id', protect, blogController.deleteBlog);

module.exports = router;
