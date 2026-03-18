const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * GisPoint — Geographic markers for the interactive GIS map.
 * Stores barangay halls, household clusters, hazard zones, and KP hotspots
 * as spatial point data for display on Leaflet map.
 */
const GisPoint = sequelize.define('GisPoint', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER, allowNull: false },
  label: { type: DataTypes.STRING(150), allowNull: false },
  point_type: {
    type: DataTypes.ENUM('barangay_hall', 'household_cluster', 'hazard_zone', 'indigent_zone', 'kp_hotspot'),
    allowNull: false,
  },
  latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
  longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
  // Flexible JSON payload: severity, resident_count, description, etc.
  metadata: { type: DataTypes.JSON },
  is_active: { type: DataTypes.TINYINT(1), defaultValue: 1 },
  created_by: { type: DataTypes.INTEGER },
}, { tableName: 'gis_points', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });

module.exports = GisPoint;
