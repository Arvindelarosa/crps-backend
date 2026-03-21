const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    barangay_id: { type: DataTypes.INTEGER, allowNull: false },
    username: { type: DataTypes.STRING(50), unique: true, allowNull: false },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    full_name: { type: DataTypes.STRING(150), allowNull: false },
    role: { type: DataTypes.ENUM('super_admin', 'lgu_viewer', 'barangay_admin', 'encoder'), allowNull: false },
    email: { type: DataTypes.STRING(100) },
    contact_number: { type: DataTypes.STRING(20) },
    position: { type: DataTypes.STRING(100) },
    is_active: { type: DataTypes.TINYINT(1), defaultValue: 1 },
    last_login: { type: DataTypes.DATE },
}, { tableName: 'users', timestamps: true, createdAt: 'created_at', updatedAt: false });

module.exports = User;
