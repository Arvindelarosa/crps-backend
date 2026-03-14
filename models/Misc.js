const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BarangayId = sequelize.define('BarangayId', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  resident_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  id_number: { type: DataTypes.STRING(50), unique: true, allowNull: false },
  qr_data: { type: DataTypes.TEXT, allowNull: false },
  issued_date: { type: DataTypes.DATEONLY, allowNull: false },
  expiry_date: { type: DataTypes.DATEONLY },
  is_active: { type: DataTypes.TINYINT(1), defaultValue: 1 },
}, { tableName: 'barangay_ids', timestamps: true, createdAt: 'created_at', updatedAt: false });

const QrScanLog = sequelize.define('QrScanLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER, allowNull: false },
  resident_id: { type: DataTypes.INTEGER, allowNull: false },
  scan_type: { type: DataTypes.ENUM('time_in','time_out'), allowNull: false },
  scan_timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  scanned_by: { type: DataTypes.INTEGER },
  purpose: { type: DataTypes.STRING(200) },
}, { tableName: 'qr_scan_logs', timestamps: false });

const ActivityLog = sequelize.define('ActivityLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER },
  user_id: { type: DataTypes.INTEGER },
  action: { type: DataTypes.STRING(100), allowNull: false },
  module: { type: DataTypes.STRING(50), allowNull: false },
  description: { type: DataTypes.TEXT },
  ip_address: { type: DataTypes.STRING(45) },
}, { tableName: 'activity_logs', timestamps: true, createdAt: 'created_at', updatedAt: false });

const SyncQueue = sequelize.define('SyncQueue', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER, allowNull: false },
  action: { type: DataTypes.ENUM('INSERT','UPDATE','DELETE'), allowNull: false },
  table_name: { type: DataTypes.STRING(50), allowNull: false },
  record_id: { type: DataTypes.INTEGER },
  payload: { type: DataTypes.JSON, allowNull: false },
  is_synced: { type: DataTypes.TINYINT(1), defaultValue: 0 },
  sync_attempts: { type: DataTypes.INTEGER, defaultValue: 0 },
  last_attempt: { type: DataTypes.DATE },
}, { tableName: 'sync_queue', timestamps: true, createdAt: 'created_at', updatedAt: false });

const DeletedRecordsArchive = sequelize.define('DeletedRecordsArchive', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  original_table: { type: DataTypes.STRING(50), allowNull: false },
  original_id: { type: DataTypes.INTEGER, allowNull: false },
  record_data: { type: DataTypes.JSON, allowNull: false },
  deleted_by: { type: DataTypes.INTEGER, allowNull: false },
  delete_reason: { type: DataTypes.TEXT },
}, { tableName: 'deleted_records_archive', timestamps: true, createdAt: 'deleted_at', updatedAt: false });

module.exports = { BarangayId, QrScanLog, ActivityLog, SyncQueue, DeletedRecordsArchive };
