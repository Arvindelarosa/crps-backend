const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * SyncLog — Server-side audit trail of every sync operation 
 * from barangay clients. Used for LGU monitoring and conflict tracking.
 */
const SyncLog = sequelize.define('SyncLog', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  // What was synced
  entity: { type: DataTypes.STRING(50), allowNull: false },   // 'resident' | 'household' | etc.
  operation: { type: DataTypes.ENUM('CREATE', 'UPDATE', 'DELETE'), allowNull: false },
  record_id: { type: DataTypes.INTEGER },                      // Server-side record ID after sync
  client_sync_id: { type: DataTypes.STRING(36) },              // UUID from the client device
  // Status
  status: { type: DataTypes.ENUM('synced', 'conflict', 'failed'), allowNull: false, defaultValue: 'synced' },
  conflict_data: { type: DataTypes.JSON },                     // What the client had vs server
  payload: { type: DataTypes.JSON },                           // The data that was synced
  error_message: { type: DataTypes.TEXT },
}, { tableName: 'sync_log', timestamps: true, createdAt: 'synced_at', updatedAt: false });

module.exports = SyncLog;
