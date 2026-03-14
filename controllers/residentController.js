const { Op } = require('sequelize');
const moment = require('moment');
const { Resident, Barangay, Household, DeletedRecordsArchive } = require('../models');
const { generateResidentCode } = require('../utils/codeGenerator');
const qrService = require('../services/qrService');

const getAll = async (req, res) => {
  try {
    const { search, sector, gender, barangay_id, page = 1, limit = 20 } = req.query;
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : barangay_id;
    const where = { is_deleted: 0 };
    if (bId) where.barangay_id = bId;
    if (gender) where.gender = gender;
    if (sector) where[sector] = 1;
    if (search) {
      where[Op.or] = [
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
        { resident_code: { [Op.like]: `%${search}%` } },
        { contact_number: { [Op.like]: `%${search}%` } },
      ];
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Resident.findAndCountAll({
      where, limit: parseInt(limit), offset,
      order: [['last_name','ASC'],['first_name','ASC']],
      include: [
        { model: Barangay, attributes: ['barangay_name','barangay_code'] },
        { model: Household, attributes: ['household_code','address','purok_sitio'] },
      ],
    });
    return res.json({ success: true, data: rows, total: count, page: +page, limit: +limit });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getById = async (req, res) => {
  try {
    const resident = await Resident.findOne({
      where: { id: req.params.id, is_deleted: 0 },
      include: [
        { model: Barangay },
        { model: Household },
      ],
    });
    if (!resident) return res.status(404).json({ success: false, message: 'Resident not found' });
    return res.json({ success: true, data: resident });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const create = async (req, res) => {
  try {
    const barangay_id = req.user.role !== 'super_admin' ? req.user.barangay_id : (req.body.barangay_id || req.user.barangay_id);
    const barangay = await Barangay.findByPk(barangay_id);
    if (!barangay) return res.status(400).json({ success: false, message: 'Invalid barangay' });

    const resident_code = await generateResidentCode(barangay.barangay_code, barangay_id);
    
    // Auto-compute senior citizen
    const age = moment().diff(moment(req.body.birthdate), 'years');
    const is_senior_citizen = age >= 60 ? 1 : (req.body.is_senior_citizen || 0);

    const resident = await Resident.create({
      ...req.body,
      barangay_id,
      resident_code,
      is_senior_citizen,
      created_by: req.user.id,
      profile_photo: req.file ? req.file.filename : null,
    });

    // Generate QR code
    const qrData = JSON.stringify({
      resident_id: resident.id,
      name: `${resident.first_name} ${resident.last_name}`,
      barangay: barangay.barangay_name,
      id_number: resident_code,
    });
    await qrService.generateQR(resident.id, qrData);
    await resident.update({ qr_code_path: `qrcodes/${resident.id}.png` });

    return res.status(201).json({ success: true, message: 'Resident created', data: resident });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

const update = async (req, res) => {
  try {
    const resident = await Resident.findOne({ where: { id: req.params.id, is_deleted: 0 } });
    if (!resident) return res.status(404).json({ success: false, message: 'Resident not found' });

    const age = moment().diff(moment(req.body.birthdate || resident.birthdate), 'years');
    const updates = { ...req.body, updated_by: req.user.id, is_senior_citizen: age >= 60 ? 1 : (req.body.is_senior_citizen || 0) };
    if (req.file) updates.profile_photo = req.file.filename;

    await resident.update(updates);
    return res.json({ success: true, message: 'Resident updated', data: resident });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const softDelete = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ success: false, message: 'Delete reason required' });
    const resident = await Resident.findOne({ where: { id: req.params.id, is_deleted: 0 } });
    if (!resident) return res.status(404).json({ success: false, message: 'Not found' });

    await DeletedRecordsArchive.create({
      original_table: 'residents', original_id: resident.id,
      record_data: resident.toJSON(), deleted_by: req.user.id, delete_reason: reason,
    });

    await resident.update({
      is_deleted: 1, is_active: 0, deleted_at: new Date(),
      deleted_by: req.user.id, delete_reason: reason,
    });
    return res.json({ success: true, message: 'Resident archived successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const restore = async (req, res) => {
  try {
    const resident = await Resident.findOne({ where: { id: req.params.id, is_deleted: 1 } });
    if (!resident) return res.status(404).json({ success: false, message: 'Not found in archive' });
    await resident.update({ is_deleted: 0, is_active: 1, deleted_at: null, deleted_by: null, delete_reason: null });
    return res.json({ success: true, message: 'Resident restored' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDeleted = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = { is_deleted: 1 };
    if (bId) where.barangay_id = bId;
    const residents = await Resident.findAll({
      where, order: [['deleted_at','DESC']],
      include: [{ model: Barangay, attributes: ['barangay_name'] }],
    });
    return res.json({ success: true, data: residents });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAll, getById, create, update, softDelete, restore, getDeleted };
