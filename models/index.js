const sequelize = require('../config/database');
const Barangay = require('./Barangay');
const User = require('./User');
const OtpToken = require('./OtpToken');
const Resident = require('./Resident');
const Household = require('./Household');
const DocumentRequest = require('./DocumentRequest');
const { KpCase, KpHearing } = require('./KpCase');
const { BarangayId, QrScanLog, ActivityLog, SyncQueue, DeletedRecordsArchive } = require('./Misc');
const SyncLog = require('./SyncLog');
const GisPoint = require('./GisPoint');
const BarangayAnalytics = require('./BarangayAnalytics');
const WorkerAttendance = require('./WorkerAttendance');

// ── Existing Associations ────────────────────────────────────────────────────
Barangay.hasMany(User, { foreignKey: 'barangay_id' });
User.belongsTo(Barangay, { foreignKey: 'barangay_id' });

User.hasMany(OtpToken, { foreignKey: 'user_id' });
OtpToken.belongsTo(User, { foreignKey: 'user_id' });

Barangay.hasMany(Household, { foreignKey: 'barangay_id' });
Household.belongsTo(Barangay, { foreignKey: 'barangay_id' });

Barangay.hasMany(Resident, { foreignKey: 'barangay_id' });
Resident.belongsTo(Barangay, { foreignKey: 'barangay_id' });

Household.hasMany(Resident, { foreignKey: 'household_id', as: 'members' });
Resident.belongsTo(Household, { foreignKey: 'household_id' });

Resident.hasOne(BarangayId, { foreignKey: 'resident_id' });
BarangayId.belongsTo(Resident, { foreignKey: 'resident_id' });

Barangay.hasMany(DocumentRequest, { foreignKey: 'barangay_id' });
Resident.hasMany(DocumentRequest, { foreignKey: 'resident_id' });
DocumentRequest.belongsTo(Resident, { foreignKey: 'resident_id' });
DocumentRequest.belongsTo(Barangay, { foreignKey: 'barangay_id' });

Barangay.hasMany(KpCase, { foreignKey: 'barangay_id' });
KpCase.belongsTo(Barangay, { foreignKey: 'barangay_id' });
KpCase.hasMany(KpHearing, { foreignKey: 'case_id', as: 'hearings' });
KpHearing.belongsTo(KpCase, { foreignKey: 'case_id' });

Resident.hasMany(QrScanLog, { foreignKey: 'resident_id' });
QrScanLog.belongsTo(Resident, { foreignKey: 'resident_id' });

// ── New Model Associations ───────────────────────────────────────────────────
Barangay.hasMany(SyncLog, { foreignKey: 'barangay_id' });
SyncLog.belongsTo(Barangay, { foreignKey: 'barangay_id' });
User.hasMany(SyncLog, { foreignKey: 'user_id' });
SyncLog.belongsTo(User, { foreignKey: 'user_id' });

Barangay.hasMany(GisPoint, { foreignKey: 'barangay_id' });
GisPoint.belongsTo(Barangay, { foreignKey: 'barangay_id' });

Barangay.hasMany(BarangayAnalytics, { foreignKey: 'barangay_id' });
BarangayAnalytics.belongsTo(Barangay, { foreignKey: 'barangay_id' });

// Worker Attendance associations
Barangay.hasMany(WorkerAttendance, { foreignKey: 'barangay_id' });
WorkerAttendance.belongsTo(Barangay, { foreignKey: 'barangay_id' });
User.hasMany(WorkerAttendance, { foreignKey: 'user_id', as: 'attendances' });
WorkerAttendance.belongsTo(User, { foreignKey: 'user_id', as: 'worker' });

module.exports = {
  sequelize,
  Barangay, User, OtpToken, Resident, Household,
  DocumentRequest, KpCase, KpHearing,
  BarangayId, QrScanLog, ActivityLog, SyncQueue, DeletedRecordsArchive,
  SyncLog, GisPoint, BarangayAnalytics,
  WorkerAttendance,
};
