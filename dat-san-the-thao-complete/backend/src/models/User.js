const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    full_name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    address: { type: DataTypes.STRING(255), allowNull: true },
    avatar_url: { type: DataTypes.STRING(500), allowNull: true },
    role: {
      type: DataTypes.ENUM('customer', 'owner', 'admin'),
      allowNull: false,
      defaultValue: 'customer',
    },
    status: {
      type: DataTypes.ENUM('active', 'locked'),
      allowNull: false,
      defaultValue: 'active',
    },
    refresh_token: { type: DataTypes.STRING(512), allowNull: true },
    last_login_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'users',
    underscored: true,
    timestamps: true,
  }
);

User.prototype.toSafeJSON = function toSafeJSON() {
  const raw = this.toJSON();
  delete raw.password_hash;
  delete raw.refresh_token;
  return raw;
};

module.exports = User;
