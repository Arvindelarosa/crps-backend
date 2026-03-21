const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { encrypt, decrypt } = require('../utils/encryption');

const KpCase = sequelize.define('KpCase', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  barangay_id: { type: DataTypes.INTEGER, allowNull: false },
  case_number: { type: DataTypes.STRING(50), unique: true, allowNull: false },
  complainant_name: { type: DataTypes.STRING(300), allowNull: false },
  complainant_address: { type: DataTypes.TEXT },
  respondent_name: { type: DataTypes.STRING(300), allowNull: false },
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
}, { 
  tableName: 'kp_cases', 
  timestamps: true, 
  createdAt: 'created_at', 
  updated_at: 'updated_at',
  hooks: {
    beforeSave: (instance) => {
      if (instance.complainant_name)    instance.complainant_name = encrypt(instance.complainant_name);
      if (instance.complainant_address) instance.complainant_address = encrypt(instance.complainant_address);
      if (instance.respondent_name)     instance.respondent_name = encrypt(instance.respondent_name);
      if (instance.respondent_address)  instance.respondent_address = encrypt(instance.respondent_address);
      if (instance.nature_of_complaint) instance.nature_of_complaint = encrypt(instance.nature_of_complaint);
      if (instance.resolution)          instance.resolution = encrypt(instance.resolution);
    },
    afterFind: (instances) => {
      const decryptRecord = (rec) => {
        if (!rec) return;
        if (rec.complainant_name)    rec.complainant_name = decrypt(rec.complainant_name);
        if (rec.complainant_address) rec.complainant_address = decrypt(rec.complainant_address);
        if (rec.respondent_name)     rec.respondent_name = decrypt(rec.respondent_name);
        if (rec.respondent_address)  rec.respondent_address = decrypt(rec.respondent_address);
        if (rec.nature_of_complaint) rec.nature_of_complaint = decrypt(rec.nature_of_complaint);
        if (rec.resolution)          rec.resolution = decrypt(rec.resolution);
      };

      if (Array.isArray(instances)) {
        instances.forEach(decryptRecord);
      } else {
        decryptRecord(instances);
      }
    }
  }
});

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
}, { 
  tableName: 'kp_hearings', 
  timestamps: true, 
  createdAt: 'created_at', 
  updated_at: false,
  hooks: {
    beforeSave: (instance) => {
      if (instance.minutes)   instance.minutes = encrypt(instance.minutes);
      if (instance.attendees) instance.attendees = encrypt(instance.attendees);
    },
    afterFind: (instances) => {
      const decryptRecord = (rec) => {
        if (!rec) return;
        if (rec.minutes)   rec.minutes = decrypt(rec.minutes);
        if (rec.attendees) rec.attendees = decrypt(rec.attendees);
      };
      if (Array.isArray(instances)) {
        instances.forEach(decryptRecord);
      } else {
        decryptRecord(instances);
      }
    }
  }
});

module.exports = { KpCase, KpHearing };
