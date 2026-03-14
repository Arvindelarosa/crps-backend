const jwt = require('jsonwebtoken');
const { User, Barangay } = require('../models');

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({
      where: { id: decoded.id, is_active: 1 },
      include: [{ model: Barangay, attributes: ['id','barangay_name','barangay_code'] }],
      attributes: { exclude: ['password_hash'] },
    });
    if (!user) return res.status(401).json({ success: false, message: 'User not found or inactive' });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

module.exports = auth;
