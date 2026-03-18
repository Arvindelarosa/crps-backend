const { GisPoint, Barangay } = require('../models');

/**
 * GET /api/v1/gis/points
 * Returns all active GIS points.
 * - lgu_viewer / super_admin: see all barangays
 * - barangay_admin / encoder: see only their barangay
 */
const getPoints = async (req, res) => {
  try {
    const where = { is_active: 1 };
    if (!['super_admin', 'lgu_viewer'].includes(req.user.role)) {
      where.barangay_id = req.user.barangay_id;
    } else if (req.query.barangay_id) {
      where.barangay_id = req.query.barangay_id;
    }
    if (req.query.type) where.point_type = req.query.type;

    const points = await GisPoint.findAll({
      where,
      include: [{ model: Barangay, attributes: ['barangay_name', 'barangay_code'] }],
      order: [['barangay_id', 'ASC']],
    });
    return res.json({ success: true, data: points });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * POST /api/v1/gis/points
 * Create a new GIS point (barangay roles only)
 */
const createPoint = async (req, res) => {
  try {
    const barangay_id = req.user.role !== 'super_admin' ? req.user.barangay_id : req.body.barangay_id;
    const point = await GisPoint.create({ ...req.body, barangay_id, created_by: req.user.id });
    return res.status(201).json({ success: true, data: point });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * PUT /api/v1/gis/points/:id
 */
const updatePoint = async (req, res) => {
  try {
    const point = await GisPoint.findByPk(req.params.id);
    if (!point) return res.status(404).json({ success: false, message: 'GIS point not found' });
    // Enforce barangay scope for non-admins
    if (!['super_admin', 'lgu_viewer'].includes(req.user.role) && point.barangay_id !== req.user.barangay_id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    await point.update(req.body);
    return res.json({ success: true, data: point });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * DELETE /api/v1/gis/points/:id (soft delete)
 */
const deletePoint = async (req, res) => {
  try {
    const point = await GisPoint.findByPk(req.params.id);
    if (!point) return res.status(404).json({ success: false, message: 'Not found' });
    await point.update({ is_active: 0 });
    return res.json({ success: true, message: 'GIS point removed' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getPoints, createPoint, updatePoint, deletePoint };
