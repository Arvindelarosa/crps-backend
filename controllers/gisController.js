const { GisPoint, Barangay } = require('../models');

/**
 * GET /api/v1/gis/points
 * Returns all active GIS points.
 * - lgu_viewer / super_admin: see all barangays
 * - barangay_admin / encoder: see only their barangay
 */
const getPoints = async (req, res) => {
  try {
    const { GisPoint, Barangay, Household, Resident, sequelize } = require('../models');
    
    const where = { is_active: 1 };
    const householdWhere = { is_deleted: 0 };

    if (!['super_admin', 'lgu_viewer'].includes(req.user.role)) {
      where.barangay_id = req.user.barangay_id;
      householdWhere.barangay_id = req.user.barangay_id;
    } else if (req.query.barangay_id) {
      where.barangay_id = req.query.barangay_id;
      householdWhere.barangay_id = req.query.barangay_id;
    }

    // 1. Fetch Dedicated GIS Points (POIs)
    const points = await GisPoint.findAll({
      where,
      include: [{ model: Barangay, attributes: ['barangay_name', 'barangay_code'] }],
      order: [['barangay_id', 'ASC']],
    });

    // 2. Fetch Households with Coordinates as Map Points
    const households = await Household.findAll({
      where: {
        ...householdWhere,
        latitude: { [require('sequelize').Op.ne]: null },
        longitude: { [require('sequelize').Op.ne]: null }
      },
      include: [
        { model: Barangay, attributes: ['barangay_name'] },
        { 
          model: Resident, 
          as: 'members', 
          attributes: ['id'],
          where: { is_active: 1, is_deleted: 0 },
          required: false 
        }
      ],
    });

    // Map households to the GIS point format
    const householdPoints = households.map(h => ({
      id: `h-${h.id}`,
      latitude: h.latitude,
      longitude: h.longitude,
      point_type: 'household_cluster',
      label: `Household: ${h.household_code}`,
      Barangay: h.Barangay,
      metadata: {
        description: `Address: ${h.address}`,
        resident_count: h.members ? h.members.length : 0,
        house_type: h.house_type,
        socioeconomic_status: h.socioeconomic_status
      }
    }));

    // 3. Fetch Barangay Hall Locations
    const barangayHalls = await Barangay.findAll({
      where: {
        latitude: { [require('sequelize').Op.ne]: null },
        longitude: { [require('sequelize').Op.ne]: null }
      }
    });

    const barangayPoints = barangayHalls.map(b => ({
      id: `b-${b.id}`,
      latitude: b.latitude,
      longitude: b.longitude,
      point_type: 'barangay_hall',
      label: `${b.barangay_name} Barangay Hall`,
      Barangay: { barangay_name: b.barangay_name },
      metadata: {
        description: `Official seat of government for ${b.barangay_name}.`,
        image_url: b.image_url,
        captain: b.captain_name,
        contact: b.contact_number
      }
    }));

    return res.json({ 
      success: true, 
      data: [...points, ...householdPoints, ...barangayPoints] 
    });
  } catch (err) {
    console.error('GIS Fetch Error:', err);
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
