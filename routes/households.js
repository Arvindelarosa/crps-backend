const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/householdController');
const auth = require('../middleware/auth');
const { requireMinRole } = require('../middleware/roleCheck');

router.use(auth);
router.get('/deleted', ctrl.getDeleted);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', requireMinRole('encoder'), ctrl.create);
router.put('/:id', requireMinRole('encoder'), ctrl.update);
router.delete('/:id', requireMinRole('barangay_admin'), ctrl.remove);
router.post('/:id/restore', requireMinRole('barangay_admin'), ctrl.restore);

module.exports = router;
