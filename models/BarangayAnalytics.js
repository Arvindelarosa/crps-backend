const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * BarangayAnalytics — Pre-aggregated demographic snapshot per barangay per date.
 * This powers the LGU cross-barangay dashboard charts without expensive live queries.
 * Recomputed nightly (or on-demand via /api/v1/analytics/compute).
 */
const BarangayAnalytics = sequelize.define('BarangayAnalytics', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER, allowNull: false },
  report_date: { type: DataTypes.DATEONLY, allowNull: false },
  // Core counts
  total_residents:      { type: DataTypes.INTEGER, defaultValue: 0 },
  total_households:     { type: DataTypes.INTEGER, defaultValue: 0 },
  // Gender breakdown
  male_count:           { type: DataTypes.INTEGER, defaultValue: 0 },
  female_count:         { type: DataTypes.INTEGER, defaultValue: 0 },
  // Sector counts (mirror of Resident boolean fields)
  senior_citizens:      { type: DataTypes.INTEGER, defaultValue: 0 },
  pwd_count:            { type: DataTypes.INTEGER, defaultValue: 0 },
  solo_parents:         { type: DataTypes.INTEGER, defaultValue: 0 },
  registered_voters:    { type: DataTypes.INTEGER, defaultValue: 0 },
  students:             { type: DataTypes.INTEGER, defaultValue: 0 },
  ofw_count:            { type: DataTypes.INTEGER, defaultValue: 0 },
  four_ps_beneficiaries:{ type: DataTypes.INTEGER, defaultValue: 0 },
  indigenous_people:    { type: DataTypes.INTEGER, defaultValue: 0 },
  unemployed_count:     { type: DataTypes.INTEGER, defaultValue: 0 },
  // Household indicators
  indigent_households:  { type: DataTypes.INTEGER, defaultValue: 0 },
  computed_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'barangay_analytics',
  timestamps: false,
  indexes: [{ unique: true, fields: ['barangay_id', 'report_date'] }],
});

module.exports = BarangayAnalytics;
