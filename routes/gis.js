const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/gisController');
const auth = require('../middleware/auth');
const { requireWriteAccess } = require('../middleware/roleCheck');

router.use(auth);

router.get('/points',       ctrl.getPoints);          // All authenticated roles
router.post('/points',      requireWriteAccess, ctrl.createPoint);
router.put('/points/:id',   requireWriteAccess, ctrl.updatePoint);
router.delete('/points/:id',requireWriteAccess, ctrl.deletePoint);

module.exports = router;
