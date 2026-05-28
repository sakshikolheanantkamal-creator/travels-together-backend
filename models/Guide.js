const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Guide = sequelize.define('Guide', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  country: {
    type: DataTypes.STRING
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  subtitle: {
    type: DataTypes.STRING
  },
  heroImage: {
    type: DataTypes.STRING
  },
  heroImage2: {
    type: DataTypes.STRING
  },
  intro: {
    type: DataTypes.JSONB // Array of strings
  },
  quickOverview: {
    type: DataTypes.JSONB // Array of objects
  },
  featuredSnippet: {
    type: DataTypes.JSONB // Object {question, answer}
  },
  visa: {
    type: DataTypes.JSONB // Object {type, details[]}
  },
  sections: {
    type: DataTypes.JSONB // Array of section objects
  },
  region: {
    type: DataTypes.STRING,
    defaultValue: 'TRENDING'
  },
  category: {
    type: DataTypes.STRING, // e.g., 'POPULAR' or 'TRAVEL GUIDES'
    defaultValue: 'TRAVEL GUIDES'
  }
}, {
  timestamps: true
});

module.exports = Guide;