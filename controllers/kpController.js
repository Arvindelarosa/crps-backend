const { KpCase, KpHearing, Barangay, ActivityLog } = require('../models');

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
    
    let cases = await KpCase.findAll({
      where, order: [['date_filed','DESC']],
      include: [{ model: Barangay, attributes: ['barangay_name'] }],
    });

    // Handle Search manually since fields are encrypted (not searchable via SQL LIKE)
    const search = req.query.search?.toLowerCase();
    if (search) {
      cases = cases.filter(c => 
        c.case_number?.toLowerCase().includes(search) ||
        c.complainant_name?.toLowerCase().includes(search) ||
        c.respondent_name?.toLowerCase().includes(search)
      );
    }

    return res.json({ success: true, data: cases });
  } catch (err) {
    console.error('KP Fetch Error:', err);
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

    // AUDIT LOG: Record access to confidential data
    await ActivityLog.create({
      barangay_id: req.user.barangay_id,
      user_id: req.user.id,
      action: 'VIEW_CONFIDENTIAL_KP_CASE',
      module: 'KP_VAULT',
      description: `Accessed full details of Case #${kpCase.case_number}`,
      ip_address: req.ip
    });

    return res.json({ success: true, data: kpCase });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const create = async (req, res) => {
  try {
    const barangay_id = req.user.role !== 'super_admin' ? req.user.barangay_id : req.body.barangay_id;
    if (!barangay_id) return res.status(400).json({ success: false, message: 'No barangay assigned to this user.' });

    const barangay = await Barangay.findByPk(barangay_id);
    if (!barangay) return res.status(400).json({ success: false, message: 'Barangay not found.' });

    const case_number = await generateCaseNumber(barangay.barangay_code, barangay_id);

    // date_filed is required by the DB — always default to today
    const date_filed = req.body.date_filed || new Date().toISOString().split('T')[0];

    const kpCase = await KpCase.create({
      ...req.body,
      barangay_id,
      case_number,
      date_filed,
      created_by: req.user.id,
    });

    // AUDIT LOG: Record case filing
    await ActivityLog.create({
      barangay_id: barangay_id,
      user_id: req.user.id,
      action: 'FILE_KP_CASE',
      module: 'KP_VAULT',
      description: `Filed new KP case: ${case_number}`,
      ip_address: req.ip
    });

    return res.status(201).json({ success: true, data: kpCase });
  } catch (err) {
    console.error('KP Create Error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

const update = async (req, res) => {
  try {
    const kpCase = await KpCase.findByPk(req.params.id);
    if (!kpCase) return res.status(404).json({ success: false, message: 'Not found' });
    await kpCase.update(req.body);

    // AUDIT LOG: Record update
    await ActivityLog.create({
      barangay_id: req.user.barangay_id,
      user_id: req.user.id,
      action: 'UPDATE_KP_CASE',
      module: 'KP_VAULT',
      description: `Updated status/details of Case #${kpCase.case_number}`,
      ip_address: req.ip
    });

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
