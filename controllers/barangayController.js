const { Barangay } = require('../models');

const getById = async (req, res) => {
  try {
    const barangay = await Barangay.findByPk(req.params.id);
    if (!barangay) {
      return res.status(404).json({ success: false, message: 'Barangay not found' });
    }
    return res.json({ success: true, data: barangay });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const update = async (req, res) => {
  try {
    // Only allow updating specific fields
    const { 
      barangay_name, 
      captain_name, 
      contact_number, 
      email, 
      latitude, 
      longitude 
    } = req.body;

    const barangay = await Barangay.findByPk(req.params.id);
    if (!barangay) {
      return res.status(404).json({ success: false, message: 'Barangay not found' });
    }

    // Role check: Only barangay_admin of this barangay or super_admin
    if (req.user.role !== 'super_admin' && req.user.barangay_id !== parseInt(req.params.id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized to update this barangay' });
    }

    await barangay.update({
      barangay_name,
      captain_name,
      contact_number,
      email,
      latitude,
      longitude
    });

    return res.json({ success: true, data: barangay });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getById, update };
