const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/kpController');
const auth = require('../middleware/auth');
const { requireMinRole } = require('../middleware/roleCheck');

router.use(auth);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', requireMinRole('encoder'), ctrl.create);
router.put('/:id', requireMinRole('encoder'), ctrl.update);
router.post('/:id/hearings', requireMinRole('encoder'), ctrl.addHearing);

module.exports = router;
