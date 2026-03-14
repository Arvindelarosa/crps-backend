const { KpCase, KpHearing, Barangay } = require('../models');

const generateCaseNumber = async (barangayCode, barangayId) => {
  const code = barangayCode.replace('BRY-', '');
  const year = new Date().getFullYear();
  const count = await KpCase.count({ where: { barangay_id: barangayId } });
  return `KP-${code}-${year}-${String(count + 1).padStart(3, '0')}`;
};

const getAll = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = {};
    if (bId) where.barangay_id = bId;
    if (req.query.status) where.status = req.query.status;
    if (req.query.is_blotter) where.is_blotter = req.query.is_blotter;
    const cases = await KpCase.findAll({
      where, order: [['date_filed','DESC']],
      include: [{ model: Barangay, attributes: ['barangay_name'] }],
    });
    return res.json({ success: true, data: cases });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getById = async (req, res) => {
  try {
    const kpCase = await KpCase.findByPk(req.params.id, {
      include: [
        { model: Barangay },
        { model: KpHearing, as: 'hearings', order: [['hearing_date','ASC']] },
      ],
    });
    if (!kpCase) return res.status(404).json({ success: false, message: 'Case not found' });
    return res.json({ success: true, data: kpCase });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const create = async (req, res) => {
  try {
    const barangay_id = req.user.role !== 'super_admin' ? req.user.barangay_id : req.body.barangay_id;
    const barangay = await Barangay.findByPk(barangay_id);
    const case_number = await generateCaseNumber(barangay.barangay_code, barangay_id);
    const kpCase = await KpCase.create({ ...req.body, barangay_id, case_number, created_by: req.user.id });
    return res.status(201).json({ success: true, data: kpCase });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const update = async (req, res) => {
  try {
    const kpCase = await KpCase.findByPk(req.params.id);
    if (!kpCase) return res.status(404).json({ success: false, message: 'Not found' });
    await kpCase.update(req.body);
    return res.json({ success: true, data: kpCase });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const addHearing = async (req, res) => {
  try {
    const kpCase = await KpCase.findByPk(req.params.id);
    if (!kpCase) return res.status(404).json({ success: false, message: 'Case not found' });
    const count = await KpHearing.count({ where: { case_id: req.params.id } });
    const hearing = await KpHearing.create({ ...req.body, case_id: req.params.id, hearing_number: count + 1 });
    if (kpCase.status === 'pending') await kpCase.update({ status: 'ongoing' });
    return res.status(201).json({ success: true, data: hearing });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAll, getById, create, update, addHearing };
