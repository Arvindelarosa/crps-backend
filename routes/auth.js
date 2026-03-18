const express = require('express');
const router = express.Router();
const { login, verifyOtp, directLogin, getMe, register, getBarangays } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/login', login);
router.post('/login/direct', directLogin);
router.post('/verify-otp', verifyOtp);
router.post('/register', register);
router.get('/barangays', getBarangays);

router.get('/me', auth, getMe);

module.exports = router;
