const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Household = sequelize.define('Household', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    barangay_id: { type: DataTypes.INTEGER, allowNull: false },
    household_code: { type: DataTypes.STRING(30), unique: true, allowNull: false },
    household_head_id: { type: DataTypes.INTEGER },
    address: { type: DataTypes.TEXT, allowNull: false },
    purok_sitio: { type: DataTypes.STRING(100) },
    house_type: { type: DataTypes.ENUM('owned', 'rented', 'shared', 'informal_settler', 'government'), allowNull: false },
    house_material: { type: DataTypes.ENUM('concrete', 'semi-concrete', 'wood', 'light_material', 'mixed'), defaultValue: 'concrete' },
    socioeconomic_status: { type: DataTypes.ENUM('indigent', 'low_income', 'middle_income', 'high_income'), defaultValue: 'low_income' },
    has_electricity: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    has_water_supply: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    has_toilet: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    latitude: { type: DataTypes.DECIMAL(10, 8) },
    longitude: { type: DataTypes.DECIMAL(11, 8) },
    is_disaster_risk_area: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    risk_type: { type: DataTypes.STRING(100) },
    is_deleted: { type: DataTypes.TINYINT(1), defaultValue: 0 },
}, { tableName: 'households', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });

module.exports = Household;
