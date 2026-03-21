const express = require('express');
const router = express.Router();
const { login, verifyOtp, directLogin, getMe, register, getBarangays, resendOtp, checkUsername } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/login', login);
router.post('/login/direct', directLogin);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/register', register);
router.get('/barangays', getBarangays);
router.get('/check-username/:username', checkUsername);

router.get('/me', auth, getMe);

module.exports = router;
