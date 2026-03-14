const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Barangay, OtpToken } = require('../models');
const { generateOtp, sendOtpEmail } = require('../services/emailService');
const { sendOtpSms } = require('../services/smsService');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ success: false, message: 'Username and password required' });

    const user = await User.findOne({
      where: { username, is_active: 1 },
      include: [{ model: Barangay, attributes: ['id','barangay_name','barangay_code'] }],
    });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    // Check if email config is provided forOTP 
    const hasEmailConfig = process.env.SMTP_USER && process.env.SMTP_PASS;
    
    // If NO email is configured, we bypass so the developer doesn't get stuck.
    // Once configured, it will ALWAYS send the OTP email.
    if (!hasEmailConfig) {
      console.log('Skipping OTP - No email configuration found in .env. Logging in directly.');
      await user.update({ last_login: new Date() });
      const accessToken = jwt.sign(
        { id: user.id, role: user.role, barangay_id: user.barangay_id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
      );
      
      const userObj = user.toJSON();
      delete userObj.password_hash;
      
      return res.json({ success: true, data: { token: accessToken, user: userObj } });
    }

    // Generate OTP
    const otp = generateOtp();
    const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await OtpToken.create({ user_id: user.id, otp_code: otp, type: 'email', expires_at: expires });

    if (user.email) {
      await sendOtpEmail(user.email, otp, user.full_name);
    }

    return res.json({
      success: true,
      message: 'OTP sent to your email',
      data: { user_id: user.id, requires_otp: true },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { user_id, otp_code } = req.body;
    const token = await OtpToken.findOne({
      where: { user_id, otp_code, is_used: 0 },
      order: [['created_at', 'DESC']],
    });
    if (!token || new Date() > token.expires_at)
      return res.status(401).json({ success: false, message: 'Invalid or expired OTP' });

    await token.update({ is_used: 1 });

    const user = await User.findOne({
      where: { id: user_id },
      include: [{ model: Barangay, attributes: ['id','barangay_name','barangay_code'] }],
      attributes: { exclude: ['password_hash'] },
    });

    await user.update({ last_login: new Date() });

    const accessToken = jwt.sign(
      { id: user.id, role: user.role, barangay_id: user.barangay_id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return res.json({
      success: true,
      message: 'Login successful',
      data: { token: accessToken, user },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const directLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ success: false, message: 'Username and password required' });

    const user = await User.findOne({
      where: { username, is_active: 1 },
      include: [{ model: Barangay, attributes: ['id','barangay_name','barangay_code'] }],
    });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    await user.update({ last_login: new Date() });

    const accessToken = jwt.sign(
      { id: user.id, role: user.role, barangay_id: user.barangay_id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    const userObj = user.toJSON();
    delete userObj.password_hash;

    return res.json({ success: true, data: { token: accessToken, user: userObj } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMe = async (req, res) => {
  try {
    return res.json({ success: true, data: req.user });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { login, verifyOtp, directLogin, getMe };
