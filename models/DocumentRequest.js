const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DocumentRequest = sequelize.define('DocumentRequest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER, allowNull: false },
  resident_id: { type: DataTypes.INTEGER, allowNull: false },
  request_number: { type: DataTypes.STRING(50), unique: true, allowNull: false },
  document_type: {
    type: DataTypes.ENUM('barangay_clearance','certificate_of_residency','certificate_of_indigency','business_permit','business_clearance','good_moral_certificate','barangay_id','cedula'),
    allowNull: false,
  },
  purpose: { type: DataTypes.TEXT },
  business_name: { type: DataTypes.STRING(200) },
  business_address: { type: DataTypes.TEXT },
  cedula_year: { type: DataTypes.INTEGER },
  amount_paid: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  or_number: { type: DataTypes.STRING(50) },
  status: { type: DataTypes.ENUM('pending','processing','released','cancelled'), defaultValue: 'pending' },
  released_at: { type: DataTypes.DATE },
  released_by: { type: DataTypes.INTEGER },
  issued_by: { type: DataTypes.INTEGER },
  is_printed: { type: DataTypes.TINYINT(1), defaultValue: 0 },
}, { tableName: 'document_requests', timestamps: true, createdAt: 'created_at', updatedAt: false });

module.exports = DocumentRequest;
