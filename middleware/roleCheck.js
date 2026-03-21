const ROLE_HIERARCHY = {
  super_admin:    4,
  barangay_admin: 3,
  encoder:        2,
  lgu_viewer:     1,
};

// Roles that have full write capabilities within their barangay
const WRITE_ROLES  = ['super_admin', 'barangay_admin', 'encoder'];
// Roles that can read data across ALL barangays
const CROSS_BARANGAY_ROLES = ['super_admin', 'lgu_viewer'];

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions' });
  }
  next();
};

const requireMinRole = (minRole) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if ((ROLE_HIERARCHY[req.user.role] ?? 0) < (ROLE_HIERARCHY[minRole] ?? 0)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions' });
  }
  next();
};

// Restrict write operations to non-LGU roles only
const requireWriteAccess = (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (!WRITE_ROLES.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'LGU accounts are read-only and cannot modify records' });
  }
  next();
};

/**
 * Enforce barangay data isolation:
 * - super_admin / lgu_viewer → can query any/all barangays
 * - barangay_admin / encoder → scoped to their assigned barangay only
 */
const enforceBarangayScope = (req, res, next) => {
  if (CROSS_BARANGAY_ROLES.includes(req.user.role)) {
    // Allow them to optionally filter by barangay_id via query param
    req.barangay_id = req.query.barangay_id || null;
  } else {
    req.barangay_id = req.user.barangay_id;
  }
  next();
};

// Alias for backward compatibility
const barangayIsolation = enforceBarangayScope;

module.exports = { requireRole, requireMinRole, requireWriteAccess, enforceBarangayScope, barangayIsolation };
