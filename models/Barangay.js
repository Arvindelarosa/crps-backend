const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Barangay = sequelize.define('Barangay', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    barangay_code: { type: DataTypes.STRING(10), unique: true, allowNull: false },
    barangay_name: { type: DataTypes.STRING(100), allowNull: false },
    municipality: { type: DataTypes.STRING(100), defaultValue: 'Mamburao' },
    province: { type: DataTypes.STRING(100), defaultValue: 'Occidental Mindoro' },
    captain_name: { type: DataTypes.STRING(150) },
    contact_number: { type: DataTypes.STRING(20) },
    email: { type: DataTypes.STRING(100) },
    latitude: { type: DataTypes.DECIMAL(10, 8) },
    longitude: { type: DataTypes.DECIMAL(11, 8) },
    image_url: { type: DataTypes.STRING(255) },
}, { tableName: 'barangays', timestamps: true, createdAt: 'created_at', updatedAt: false });

module.exports = Barangay;
