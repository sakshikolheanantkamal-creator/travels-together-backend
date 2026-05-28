const Blog = require('../models/Blog');
const { Op } = require('sequelize');

const getAllBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.findAll();
    res.json(blogs);
  } catch (error) {
    next(error);
  }
};

const getBlogBySlugOrId = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const blog = await Blog.findOne({
      where: {
        [Op.or]: [
          { id: isNaN(idOrSlug) ? -1 : parseInt(idOrSlug) },
          { slug: idOrSlug }
        ]
      }
    });
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.json(blog);
  } catch (error) {
    next(error);
  }
};

const createBlog = async (req, res, next) => {
  try {
    const newBlog = await Blog.create(req.body);
    res.status(201).json(newBlog);
  } catch (error) {
    next(error);
  }
};

const updateAllBlogs = async (req, res, next) => {
  try {
    const blogs = Array.isArray(req.body) ? req.body : req.body.blogs;
    if (!blogs) {
      return res.status(400).json({ message: 'Invalid data format' });
    }
    for (const blogData of blogs) {
      await Blog.upsert(blogData);
    }
    res.json({ message: 'All blogs updated successfully' });
  } catch (error) {
    next(error);
  }
};

const updateBlog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [updatedCount] = await Blog.update(req.body, {
      where: { id }
    });
    if (updatedCount === 0) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    const updatedBlog = await Blog.findByPk(id);
    res.json(updatedBlog);
  } catch (error) {
    next(error);
  }
};

const deleteBlog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deletedCount = await Blog.destroy({
      where: { id }
    });
    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBlogs,
  getBlogBySlugOrId,
  createBlog,
  updateAllBlogs,
  updateBlog,
  deleteBlog
};
