const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/syncController');
const auth = require('../middleware/auth');

router.use(auth);
router.get('/pending', ctrl.getPending);
router.post('/queue', ctrl.addToQueue);
router.patch('/:id/synced', ctrl.markSynced);

module.exports = router;
