const { ActivityLog } = require('../models');

const logActivity = (action, module) => async (req, res, next) => {
  // Store original json to intercept response
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    if (res.statusCode < 400 && req.user) {
      ActivityLog.create({
        barangay_id: req.user.barangay_id,
        user_id: req.user.id,
        action,
        module,
        description: `${req.user.full_name} performed ${action} on ${module}`,
        ip_address: req.ip || req.connection?.remoteAddress,
      }).catch(() => {}); // Don't block response on log failure
    }
    return originalJson(data);
  };
  next();
};

module.exports = logActivity;
