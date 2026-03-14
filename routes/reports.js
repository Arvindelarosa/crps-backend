const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reportController');
const auth = require('../middleware/auth');
const { requireMinRole } = require('../middleware/roleCheck');

router.use(auth);
router.get('/dashboard', ctrl.getDashboardStats);
router.get('/sectors', ctrl.getSectorReport);
router.get('/residents', ctrl.getResidentList);

module.exports = router;
