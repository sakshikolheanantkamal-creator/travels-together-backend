const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Itinerary = sequelize.define('Itinerary', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  duration: {
    type: DataTypes.STRING
  },
  difficulty: {
    type: DataTypes.STRING
  },
  bestTime: {
    type: DataTypes.STRING
  },
  image: {
    type: DataTypes.STRING
  },
  highlights: {
    type: DataTypes.JSONB // Array of strings
  },
  days: {
    type: DataTypes.JSONB // Array of day objects
  }
}, {
  timestamps: true
});

module.exports = Itinerary;
