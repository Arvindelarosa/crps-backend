const { WorkerAttendance, User, Barangay } = require('../models');
const { Op } = require('sequelize');
const QRCode = require('qrcode');

// ── Generate a QR code for a worker (returns base64 data URL) ────────────────
const generateWorkerQR = async (req, res) => {
  try {
    const user = await User.findOne({ where: { id: req.params.userId, is_active: 1 } });
    if (!user) return res.status(404).json({ success: false, message: 'Worker not found' });

    const payload = JSON.stringify({
      type: 'worker',
      user_id: user.id,
      full_name: user.full_name,
      role: user.role,
    });

    const qrDataUrl = await QRCode.toDataURL(payload, { width: 300, margin: 2 });
    return res.json({ success: true, data: { qr_data_url: qrDataUrl, payload } });
  } catch (err) {
    console.error('Worker QR Gen Error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── Scan a worker QR → log time_in / time_out ─────────────────────────────────
const scanWorker = async (req, res) => {
  try {
    const { qr_content } = req.body;
    if (!qr_content) return res.status(400).json({ success: false, message: 'No QR data received' });

    let parsed;
    try {
      parsed = typeof qr_content === 'object' ? qr_content : JSON.parse(qr_content.trim());
    } catch {
      return res.status(400).json({ success: false, message: 'Invalid QR format' });
    }

    if (!parsed || parsed.type !== 'worker' || !parsed.user_id) {
      return res.status(400).json({ success: false, message: 'This QR is not a worker badge.' });
    }

    const worker = await User.findOne({ where: { id: parsed.user_id, is_active: 1 } });
    if (!worker) return res.status(404).json({ success: false, message: 'Worker account not found or inactive' });

    const today = new Date().toISOString().split('T')[0];

    // Determine time_in / time_out based on last scan today
    const lastScan = await WorkerAttendance.findOne({
      where: { user_id: worker.id, scan_date: today },
      order: [['scan_timestamp', 'DESC']],
    });
    const scan_type = (!lastScan || lastScan.scan_type === 'time_out') ? 'time_in' : 'time_out';

    const log = await WorkerAttendance.create({
      barangay_id: worker.barangay_id,
      user_id: worker.id,
      scan_type,
      scan_date: today,
      scan_timestamp: new Date(),
      scanned_by: req.user ? req.user.id : null,
    });

    return res.json({
      success: true,
      data: {
        scan_type,
        worker: {
          id: worker.id,
          full_name: worker.full_name,
          role: worker.role,
          position: worker.position,
        },
        log,
      },
    });
  } catch (err) {
    console.error('Worker Scan Error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── Get attendance logs (optionally filter by date) ────────────────────────────
const getAttendanceLogs = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const targetDate = req.query.date || new Date().toISOString().split('T')[0];

    const where = { scan_date: targetDate };
    if (bId) where.barangay_id = bId;

    const logs = await WorkerAttendance.findAll({
      where,
      order: [['scan_timestamp', 'DESC']],
      include: [{ model: User, as: 'worker', attributes: ['id', 'full_name', 'role', 'position'] }],
    });

    return res.json({ success: true, data: logs });
  } catch (err) {
    console.error('Attendance Logs Error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── Get daily summary (who is present today, total hours) ─────────────────────
const getAttendanceSummary = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const targetDate = req.query.date || new Date().toISOString().split('T')[0];

    const where = { scan_date: targetDate };
    if (bId) where.barangay_id = bId;

    // Get all workers of this barangay
    const workers = await User.findAll({
      where: { barangay_id: bId, is_active: 1 },
      attributes: ['id', 'full_name', 'role', 'position'],
    });

    // Get all attendance logs for today
    const logs = await WorkerAttendance.findAll({
      where,
      order: [['user_id', 'ASC'], ['scan_timestamp', 'ASC']],
    });

    // Build summary per worker
    const summary = workers.map((w) => {
      const workerLogs = logs.filter((l) => l.user_id === w.id);
      const timeIn  = workerLogs.find((l) => l.scan_type === 'time_in')?.scan_timestamp;
      const timeOut = workerLogs.find((l) => l.scan_type === 'time_out')?.scan_timestamp;

      let totalMinutes = null;
      if (timeIn && timeOut) {
        totalMinutes = Math.round((new Date(timeOut) - new Date(timeIn)) / 60000);
      }

      return {
        worker: w,
        status: timeIn ? (timeOut ? 'timed_out' : 'present') : 'absent',
        time_in: timeIn || null,
        time_out: timeOut || null,
        total_minutes: totalMinutes,
        scans: workerLogs.length,
      };
    });

    return res.json({ success: true, data: summary, date: targetDate });
  } catch (err) {
    console.error('Attendance Summary Error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { generateWorkerQR, scanWorker, getAttendanceLogs, getAttendanceSummary };
