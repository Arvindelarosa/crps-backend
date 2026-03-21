const { DocumentRequest, Resident, Barangay, User } = require('../models');

const generateRequestNumber = async (barangayCode) => {
  const code = barangayCode.replace('BRY-', '');
  const year = new Date().getFullYear();
  const count = await DocumentRequest.count();
  return `DOC-${code}-${year}-${String(count + 1).padStart(5, '0')}`;
};

const getAll = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = {};
    if (bId) where.barangay_id = bId;
    if (req.query.status) where.status = req.query.status;
    if (req.query.document_type) where.document_type = req.query.document_type;

    const docs = await DocumentRequest.findAll({
      where, order: [['created_at','DESC']],
      include: [
        { model: Resident, attributes: ['id','first_name','last_name','resident_code'] },
        { model: Barangay, attributes: ['barangay_name'] },
      ],
    });
    return res.json({ success: true, data: docs });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getById = async (req, res) => {
  try {
    const doc = await DocumentRequest.findByPk(req.params.id, {
      include: [
        { model: Resident },
        { model: Barangay },
      ],
    });
    if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: doc });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const create = async (req, res) => {
  try {
    const barangay_id = req.user.role !== 'super_admin' ? req.user.barangay_id : (req.body.barangay_id || req.user.barangay_id);
    const barangay = await Barangay.findByPk(barangay_id);
    const request_number = await generateRequestNumber(barangay.barangay_code);
    const doc = await DocumentRequest.create({
      ...req.body, barangay_id, request_number, issued_by: req.user.id,
    });
    return res.status(201).json({ success: true, data: doc });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateStatus = async (req, res) => {
  try {
    const doc = await DocumentRequest.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
    
    const oldStatus = doc.status;
    const newStatus = req.body.status;
    const updates = { status: newStatus };
    
    if (req.body.or_number) updates.or_number = req.body.or_number;
    
    if (newStatus === 'released') { 
      updates.released_at = new Date(); 
      updates.released_by = req.user.id; 
    }
    
    await doc.update(updates);

    return res.json({ success: true, data: doc });
  } catch (err) {
    console.error('Update status error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getResidentDocs = async (req, res) => {
  try {
    const docs = await DocumentRequest.findAll({
      where: { resident_id: req.params.residentId },
      order: [['created_at','DESC']],
    });
    return res.json({ success: true, data: docs });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAll, getById, create, updateStatus, getResidentDocs };
