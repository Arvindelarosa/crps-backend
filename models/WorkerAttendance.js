const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const WorkerAttendance = sequelize.define('WorkerAttendance', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id:  { type: DataTypes.INTEGER, allowNull: false },
  user_id:      { type: DataTypes.INTEGER, allowNull: false },
  scan_type:    { type: DataTypes.ENUM('time_in', 'time_out'), allowNull: false },
  scan_date:    { type: DataTypes.DATEONLY, allowNull: false },
  scan_timestamp: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  scanned_by:   { type: DataTypes.INTEGER }, // who operated the scanner
  notes:        { type: DataTypes.STRING(255) },
}, {
  tableName: 'worker_attendance',
  timestamps: false,
});

module.exports = WorkerAttendance;
