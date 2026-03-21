const express = require('express');
const router = express.Router();
const { getById, update } = require('../controllers/barangayController');
const auth = require('../middleware/auth');

router.get('/:id', auth, getById);
router.put('/:id', auth, update);

module.exports = router;
