const { QrScanLog, Resident, BarangayId, Barangay } = require('../models');

const scan = async (req, res) => {
  try {
    const { qr_data, qr_content, purpose } = req.body;
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.body.barangay_id;
    let parsed;
    try { parsed = JSON.parse(qr_content || qr_data); } catch { return res.status(400).json({ success: false, message: 'Invalid QR data' }); }

    const resident = await Resident.findOne({
      where: { id: parsed.resident_id, is_deleted: 0 },
      include: [{ model: Barangay, attributes: ['barangay_name'] }],
    });
    if (!resident) return res.status(404).json({ success: false, message: 'Resident not found' });

    // Determine time_in or time_out (last scan logic)
    const lastScan = await QrScanLog.findOne({
      where: { resident_id: resident.id },
      order: [['scan_timestamp','DESC']],
    });
    const scan_type = (!lastScan || lastScan.scan_type === 'time_out') ? 'time_in' : 'time_out';

    // bId was resolving to null if req.user.barangay_id wasn't populated or req.body missed it.
    // Use the exact barangay_id from the found Resident to ensure integrity.
    const log = await QrScanLog.create({
      barangay_id: resident.barangay_id, 
      resident_id: resident.id,
      scan_type, 
      scanned_by: req.user ? req.user.id : null, 
      purpose,
    });

    return res.json({
      success: true,
      data: { scan_type, resident: { id: resident.id, full_name: `${resident.first_name} ${resident.last_name}`, barangay: resident.Barangay?.barangay_name }, log },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getVisitorLog = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = {};
    if (bId) where.barangay_id = bId;
    const logs = await QrScanLog.findAll({
      where, order: [['scan_timestamp','DESC']], limit: 100,
      include: [{ model: Resident, attributes: ['id','first_name','last_name','resident_code'] }],
    });
    return res.json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const generateId = async (req, res) => {
  try {
    const resident = await Resident.findOne({
      where: { id: req.params.residentId, is_deleted: 0 },
      include: [{ model: Barangay }],
    });
    if (!resident) return res.status(404).json({ success: false, message: 'Resident not found' });

    const qr_data = JSON.stringify({
      resident_id: resident.id,
      name: `${resident.first_name} ${resident.last_name}`,
      barangay: resident.Barangay.barangay_name,
      id_number: resident.resident_code,
    });

    const issued_date = new Date();
    const expiry_date = new Date(issued_date);
    expiry_date.setFullYear(expiry_date.getFullYear() + 3);

    const [bid] = await BarangayId.upsert({
      resident_id: resident.id, id_number: resident.resident_code,
      qr_data, issued_date, expiry_date, is_active: 1,
    });

    return res.json({ success: true, data: bid });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getById = async (req, res) => {
  try {
    const bid = await BarangayId.findOne({
      where: { resident_id: req.params.residentId, is_active: 1 },
      order: [['createdAt', 'DESC']],
    });
    if (!bid) return res.status(404).json({ success: false, message: 'No active ID found for this resident.' });
    return res.json({ success: true, data: bid });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { scan, getVisitorLog, generateId, getById };
