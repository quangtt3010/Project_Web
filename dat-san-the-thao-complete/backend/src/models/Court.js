const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Court = sequelize.define(
  'Court',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    owner_id: { type: DataTypes.INTEGER, allowNull: true },
    code: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    sportType: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Cầu Lông' },
    location: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    pricePerHour: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 100000 },
    status: {
      type: DataTypes.ENUM('active', 'maintenance'),
      allowNull: false,
      defaultValue: 'active',
    },
    approval_status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'approved',
    },
    image_url: { type: DataTypes.STRING(500), allowNull: true },
  },
  {
    tableName: 'courts',
    underscored: true,
    timestamps: true,
  }
);

module.exports = Court;
