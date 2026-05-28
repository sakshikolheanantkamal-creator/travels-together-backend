const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Content = sequelize.define('Content', {
  key: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  data: {
    type: DataTypes.JSONB,
    allowNull: false
  }
}, {
  timestamps: true,
  tableName: 'Contents'
});

module.exports = Content;
