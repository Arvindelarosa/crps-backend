const bcrypt = require('bcryptjs');
const { User, Barangay } = require('../models');
const { sendApprovalEmail } = require('../services/emailService');

const getAll = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = {};
    if (bId) where.barangay_id = bId;
    const users = await User.findAll({
      where, attributes: { exclude: ['password_hash'] },
      include: [{ model: Barangay, attributes: ['barangay_name'] }],
      order: [['full_name','ASC']],
    });
    return res.json({ success: true, data: users });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const create = async (req, res) => {
  try {
    const hash = await bcrypt.hash(req.body.password, 12);
    const barangay_id = req.user.role !== 'super_admin' ? req.user.barangay_id : req.body.barangay_id;
    const user = await User.create({ ...req.body, barangay_id, password_hash: hash });
    const result = user.toJSON();
    delete result.password_hash;
    return res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError')
      return res.status(400).json({ success: false, message: 'Username already exists' });
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const update = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Not found' });
    const updates = { ...req.body };
    if (updates.password) { updates.password_hash = await bcrypt.hash(updates.password, 12); delete updates.password; }
    await user.update(updates);
    const result = user.toJSON();
    delete result.password_hash;
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const toggleActive = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Not found' });
    if (user.id === req.user.id) return res.status(400).json({ success: false, message: 'Cannot deactivate own account' });
    const newStatus = user.is_active ? 0 : 1;
    await user.update({ is_active: newStatus });
    
    // Send approval email if account is being activated
    if (newStatus === 1 && user.email) {
      // Fire and forget email sending
      sendApprovalEmail(user.email, user.full_name);
    }

    return res.json({ success: true, message: `User ${newStatus ? 'activated' : 'deactivated'}` });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAll, create, update, toggleActive };
