const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/attendanceController');
const auth = require('../middleware/auth');
const { requireMinRole } = require('../middleware/roleCheck');

router.use(auth);
router.get('/worker-qr/:userId', ctrl.generateWorkerQR);
router.post('/scan-worker', ctrl.scanWorker);
router.get('/logs', ctrl.getAttendanceLogs);
router.get('/summary', ctrl.getAttendanceSummary);

module.exports = router;
