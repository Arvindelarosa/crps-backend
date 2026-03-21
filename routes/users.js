const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/userController');
const auth = require('../middleware/auth');
const { requireMinRole } = require('../middleware/roleCheck');

router.use(auth);
router.get('/', requireMinRole('barangay_admin'), ctrl.getAll);
router.post('/', requireMinRole('barangay_admin'), ctrl.create);
router.put('/:id', requireMinRole('barangay_admin'), ctrl.update);
router.patch('/:id/toggle', requireMinRole('barangay_admin'), ctrl.toggleActive);

module.exports = router;
