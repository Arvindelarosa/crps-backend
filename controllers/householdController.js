const { Household, Resident, Barangay } = require('../models');

const generateHouseholdCode = async (barangayCode, barangayId) => {
  const code = barangayCode.replace('BRY-','');
  const count = await Household.count({ where: { barangay_id: barangayId } });
  return `HH-${code}-${String(count + 1).padStart(4, '0')}`;
};

const getAll = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = { is_deleted: 0 };
    if (bId) where.barangay_id = bId;
    if (req.query.house_type) where.house_type = req.query.house_type;
    if (req.query.socioeconomic_status) where.socioeconomic_status = req.query.socioeconomic_status;

    const households = await Household.findAll({
      where, order: [['created_at','DESC']],
      include: [
        { model: Barangay, attributes: ['barangay_name'] },
        { model: Resident, as: 'members', where: { is_deleted: 0 }, required: false,
          attributes: ['id','first_name','last_name','is_household_head'] },
      ],
    });
    return res.json({ success: true, data: households });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getById = async (req, res) => {
  try {
    const household = await Household.findOne({
      where: { id: req.params.id, is_deleted: 0 },
      include: [
        { model: Barangay },
        { model: Resident, as: 'members', where: { is_deleted: 0 }, required: false },
      ],
    });
    if (!household) return res.status(404).json({ success: false, message: 'Household not found' });
    return res.json({ success: true, data: household });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const create = async (req, res) => {
  try {
    const barangay_id = req.user.role !== 'super_admin' ? req.user.barangay_id : (req.body.barangay_id || req.user.barangay_id);
    const barangay = await Barangay.findByPk(barangay_id);
    const household_code = await generateHouseholdCode(barangay.barangay_code, barangay_id);
    const household = await Household.create({ ...req.body, barangay_id, household_code });
    return res.status(201).json({ success: true, data: household });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const update = async (req, res) => {
  try {
    const household = await Household.findOne({ where: { id: req.params.id, is_deleted: 0 } });
    if (!household) return res.status(404).json({ success: false, message: 'Not found' });
    await household.update(req.body);
    return res.json({ success: true, data: household });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const remove = async (req, res) => {
  try {
    const household = await Household.findOne({ where: { id: req.params.id, is_deleted: 0 } });
    if (!household) return res.status(404).json({ success: false, message: 'Not found' });
    await household.update({ is_deleted: 1 });
    return res.json({ success: true, message: 'Household archived' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDeleted = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = { is_deleted: 1 };
    if (bId) where.barangay_id = bId;
    const households = await Household.findAll({
      where, order: [['updated_at','DESC']],
      include: [
        { model: Barangay, attributes: ['barangay_name'] },
        { model: Resident, as: 'members', where: { is_deleted: 0 }, required: false, attributes: ['id', 'first_name', 'last_name', 'is_household_head'] },
      ],
    });
    return res.json({ success: true, data: households });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const restore = async (req, res) => {
  try {
    const household = await Household.findOne({ where: { id: req.params.id, is_deleted: 1 } });
    if (!household) return res.status(404).json({ success: false, message: 'Not found in archive' });
    
    // Reset deletion flags
    await household.update({ is_deleted: 0 });
    return res.json({ success: true, message: 'Household restored' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAll, getById, create, update, remove, getDeleted, restore };
