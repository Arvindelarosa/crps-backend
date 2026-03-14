const { SyncQueue } = require('../models');

const getPending = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = { is_synced: 0 };
    if (bId) where.barangay_id = bId;
    const items = await SyncQueue.findAll({ where, order: [['created_at','ASC']] });
    return res.json({ success: true, data: items });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const markSynced = async (req, res) => {
  try {
    await SyncQueue.update({ is_synced: 1 }, { where: { id: req.params.id } });
    return res.json({ success: true, message: 'Marked synced' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const addToQueue = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.body.barangay_id;
    const item = await SyncQueue.create({ ...req.body, barangay_id: bId });
    return res.status(201).json({ success: true, data: item });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getPending, markSynced, addToQueue };
