const ROLE_HIERARCHY = {
  super_admin: 4,
  barangay_admin: 3,
  encoder: 2,
  viewer: 1,
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions' });
  }
  next();
};

const requireMinRole = (minRole) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (ROLE_HIERARCHY[req.user.role] < ROLE_HIERARCHY[minRole]) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions' });
  }
  next();
};

// Enforce barangay isolation (non-super_admin can only see their barangay)
const barangayIsolation = (req, res, next) => {
  if (req.user.role !== 'super_admin') {
    req.barangay_id = req.user.barangay_id;
  } else {
    req.barangay_id = req.query.barangay_id || req.body.barangay_id || null;
  }
  next();
};

module.exports = { requireRole, requireMinRole, barangayIsolation };
