const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Booking = sequelize.define(
  'Booking',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    booking_code: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    court_id: { type: DataTypes.INTEGER, allowNull: false },
    customerName: { type: DataTypes.STRING(120), allowNull: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    date: { type: DataTypes.STRING(20), allowNull: false }, // YYYY-MM-DD
    startTime: { type: DataTypes.STRING(10), allowNull: false }, // HH:mm
    endTime: { type: DataTypes.STRING(10), allowNull: false }, // HH:mm
    playerCount: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 4 },
    totalPrice: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    paymentMethod: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'at_court',
    },
    addonsJson: { type: DataTypes.TEXT, allowNull: true },
    note: { type: DataTypes.STRING(500), allowNull: true },
    status: {
      type: DataTypes.ENUM('Pending', 'Confirmed', 'Cancelled', 'Completed'),
      allowNull: false,
      defaultValue: 'Pending',
    },
  },
  {
    tableName: 'bookings',
    underscored: true,
    timestamps: true,
  }
);

module.exports = Booking;
