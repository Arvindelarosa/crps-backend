const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Resident = sequelize.define('Resident', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    barangay_id: { type: DataTypes.INTEGER, allowNull: false },
    household_id: { type: DataTypes.INTEGER },
    resident_code: { type: DataTypes.STRING(30), unique: true, allowNull: false },
    last_name: { type: DataTypes.STRING(100), allowNull: false },
    first_name: { type: DataTypes.STRING(100), allowNull: false },
    middle_name: { type: DataTypes.STRING(100) },
    suffix: { type: DataTypes.STRING(10) },
    gender: { type: DataTypes.ENUM('male', 'female', 'prefer_not_to_say'), allowNull: false },
    birthdate: { type: DataTypes.DATEONLY, allowNull: false },
    birthplace: { type: DataTypes.STRING(200) },
    civil_status: { type: DataTypes.ENUM('single', 'married', 'widowed', 'separated', 'annulled', 'live_in'), allowNull: false },
    religion: { type: DataTypes.STRING(100) },
    nationality: { type: DataTypes.STRING(100), defaultValue: 'Filipino' },
    occupation: { type: DataTypes.STRING(150) },
    monthly_income: { type: DataTypes.DECIMAL(12, 2) },
    highest_education: { type: DataTypes.ENUM('no_formal', 'elementary', 'high_school', 'vocational', 'college', 'post_graduate') },
    contact_number: { type: DataTypes.STRING(20) },
    email: { type: DataTypes.STRING(100) },
    full_address: { type: DataTypes.TEXT },
    is_household_head: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    profile_photo: { type: DataTypes.STRING(255) },
    qr_code_path: { type: DataTypes.STRING(255) },
    blood_type: { type: DataTypes.STRING(5) },
    emergency_contact_name: { type: DataTypes.STRING(100) },
    emergency_contact_address: { type: DataTypes.STRING(255) },
    emergency_contact_number: { type: DataTypes.STRING(20) },
    // Sectors
    is_senior_citizen: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    is_solo_parent: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    is_pwd: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    is_registered_voter: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    is_student: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    is_ofw: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    is_4ps_beneficiary: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    is_indigenous_people: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    is_unemployed: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    // Sector details
    pwd_type: { type: DataTypes.STRING(100) },
    solo_parent_id_no: { type: DataTypes.STRING(50) },
    voter_id_no: { type: DataTypes.STRING(50) },
    school_name: { type: DataTypes.STRING(200) },
    ip_tribe: { type: DataTypes.STRING(100) },
    ofw_country: { type: DataTypes.STRING(100) },
    // Soft delete
    is_active: { type: DataTypes.TINYINT(1), defaultValue: 1 },
    is_deleted: { type: DataTypes.TINYINT(1), defaultValue: 0 },
    deleted_at: { type: DataTypes.DATE },
    deleted_by: { type: DataTypes.INTEGER },
    delete_reason: { type: DataTypes.TEXT },
    created_by: { type: DataTypes.INTEGER },
    updated_by: { type: DataTypes.INTEGER },
    // Offline-first sync tracking
    sync_id:            { type: DataTypes.STRING(36), unique: true },  // UUID from client device
    sync_status:        { type: DataTypes.ENUM('local','synced','conflict'), defaultValue: 'synced' },
    client_created_at:  { type: DataTypes.DATE },  // Timestamp from client device clock
    last_synced_at:     { type: DataTypes.DATE },
}, { tableName: 'residents', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });

module.exports = Resident;
