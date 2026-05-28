const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Blog = sequelize.define('Blog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  excerpt: {
    type: DataTypes.TEXT
  },
  content: {
    type: DataTypes.TEXT
  },
  author: {
    type: DataTypes.STRING
  },
  date: {
    type: DataTypes.STRING
  },
  category: {
    type: DataTypes.STRING
  },
  image: {
    type: DataTypes.STRING
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  readTime: {
    type: DataTypes.STRING
  }
}, {
  timestamps: true
});

module.exports = Blog;
