const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/qrController');
const auth = require('../middleware/auth');

router.use(auth);
router.post('/scan', ctrl.scan);
router.get('/visitor-log', ctrl.getVisitorLog);
router.post('/generate-id/:residentId', ctrl.generateId);
router.get('/id/:residentId', ctrl.getById);

module.exports = router;
