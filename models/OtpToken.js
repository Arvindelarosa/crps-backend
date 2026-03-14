const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OtpToken = sequelize.define('OtpToken', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  otp_code: { type: DataTypes.STRING(10), allowNull: false },
  type: { type: DataTypes.ENUM('sms','email'), allowNull: false },
  expires_at: { type: DataTypes.DATE, allowNull: false },
  is_used: { type: DataTypes.TINYINT(1), defaultValue: 0 },
}, { tableName: 'otp_tokens', timestamps: true, createdAt: 'created_at', updatedAt: false });

module.exports = OtpToken;
