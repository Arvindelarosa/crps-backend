const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const KpCase = sequelize.define('KpCase', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER, allowNull: false },
  case_number: { type: DataTypes.STRING(50), unique: true, allowNull: false },
  complainant_name: { type: DataTypes.STRING(200), allowNull: false },
  complainant_address: { type: DataTypes.TEXT },
  respondent_name: { type: DataTypes.STRING(200), allowNull: false },
  respondent_address: { type: DataTypes.TEXT },
  nature_of_complaint: { type: DataTypes.TEXT, allowNull: false },
  complaint_category: {
    type: DataTypes.ENUM('property_dispute','physical_injury','oral_defamation','theft','damage_to_property','family_dispute','noise_disturbance','trespassing','others'),
    allowNull: false,
  },
  date_filed: { type: DataTypes.DATEONLY, allowNull: false },
  status: { type: DataTypes.ENUM('pending','ongoing','settled','endorsed_to_court','dismissed','archived'), defaultValue: 'pending' },
  mediator_name: { type: DataTypes.STRING(200) },
  resolution: { type: DataTypes.TEXT },
  resolved_date: { type: DataTypes.DATEONLY },
  is_blotter: { type: DataTypes.TINYINT(1), defaultValue: 0 },
  created_by: { type: DataTypes.INTEGER },
}, { tableName: 'kp_cases', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });

const KpHearing = sequelize.define('KpHearing', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  case_id: { type: DataTypes.INTEGER, allowNull: false },
  hearing_date: { type: DataTypes.DATE, allowNull: false },
  hearing_number: { type: DataTypes.INTEGER, defaultValue: 1 },
  venue: { type: DataTypes.STRING(200) },
  attendees: { type: DataTypes.TEXT },
  minutes: { type: DataTypes.TEXT },
  outcome: { type: DataTypes.ENUM('continued','settled','endorsed','dismissed','pending'), defaultValue: 'pending' },
  next_hearing_date: { type: DataTypes.DATE },
}, { tableName: 'kp_hearings', timestamps: true, createdAt: 'created_at', updatedAt: false });

module.exports = { KpCase, KpHearing };
