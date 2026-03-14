const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/documentController');
const auth = require('../middleware/auth');
const { requireMinRole } = require('../middleware/roleCheck');

router.use(auth);
router.get('/', ctrl.getAll);
router.get('/resident/:residentId', ctrl.getResidentDocs);
router.get('/:id', ctrl.getById);
router.post('/', requireMinRole('encoder'), ctrl.create);
router.patch('/:id/status', requireMinRole('encoder'), ctrl.updateStatus);

module.exports = router;
