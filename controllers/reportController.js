const { sequelize, Resident, Household, KpCase, DocumentRequest, Barangay } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

const getDashboardStats = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = { is_deleted: 0 };
    if (bId) where.barangay_id = bId;

    const today = moment();
    const senior_cutoff = moment().subtract(60, 'years').format('YYYY-MM-DD');
    const child_cutoff = moment().subtract(18, 'years').format('YYYY-MM-DD');

    const [total, households, seniors, children, voters, cases, docs] = await Promise.all([
      Resident.count({ where }),
      Household.count({ where: { is_deleted: 0, ...(bId ? { barangay_id: bId } : {}) } }),
      Resident.count({ where: { ...where, is_senior_citizen: 1 } }),
      Resident.count({ where: { ...where, birthdate: { [Op.gt]: child_cutoff } } }),
      Resident.count({ where: { ...where, is_registered_voter: 1 } }),
      KpCase.count({ where: { status: ['pending','ongoing'], ...(bId ? { barangay_id: bId } : {}) } }),
      DocumentRequest.count({ where: { status: 'pending', ...(bId ? { barangay_id: bId } : {}) } }),
    ]);

    // Gender breakdown
    const genderCounts = await Resident.findAll({
      where, attributes: ['gender', [sequelize.fn('COUNT','*'), 'count']],
      group: ['gender'], raw: true,
    });

    // Age group breakdown
    const ageGroups = await sequelize.query(`
      SELECT
        CASE
          WHEN TIMESTAMPDIFF(YEAR, birthdate, CURDATE()) < 5 THEN '0-4'
          WHEN TIMESTAMPDIFF(YEAR, birthdate, CURDATE()) < 18 THEN '5-17'
          WHEN TIMESTAMPDIFF(YEAR, birthdate, CURDATE()) < 30 THEN '18-29'
          WHEN TIMESTAMPDIFF(YEAR, birthdate, CURDATE()) < 60 THEN '30-59'
          ELSE '60+'
        END as age_group,
        COUNT(*) as count
      FROM residents
      WHERE is_deleted = 0 ${bId ? `AND barangay_id = ${bId}` : ''}
      GROUP BY age_group
    `, { type: sequelize.QueryTypes.SELECT });

    // Monthly document requests (last 6 months)
    const monthlyDocs = await sequelize.query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count
      FROM document_requests
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      ${bId ? `AND barangay_id = ${bId}` : ''}
      GROUP BY month ORDER BY month ASC
    `, { type: sequelize.QueryTypes.SELECT });

    return res.json({
      success: true,
      data: { total, households, seniors, children, voters, active_cases: cases, pending_docs: docs,
        gender_counts: genderCounts, age_groups: ageGroups, monthly_docs: monthlyDocs },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getSectorReport = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = { is_deleted: 0 };
    if (bId) where.barangay_id = bId;

    const sectors = ['is_senior_citizen','is_solo_parent','is_pwd','is_registered_voter',
      'is_student','is_ofw','is_4ps_beneficiary','is_indigenous_people','is_unemployed'];

    const results = {};
    for (const s of sectors) {
      results[s] = await Resident.count({ where: { ...where, [s]: 1 } });
    }
    return res.json({ success: true, data: results });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getResidentList = async (req, res) => {
  try {
    const { sector, barangay_id } = req.query;
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : barangay_id;
    const where = { is_deleted: 0 };
    if (bId) where.barangay_id = bId;
    if (sector) where[sector] = 1;
    const residents = await Resident.findAll({
      where, order: [['last_name','ASC'],['first_name','ASC']],
      include: [{ model: Barangay, attributes: ['barangay_name'] }],
    });
    return res.json({ success: true, data: residents });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getDashboardStats, getSectorReport, getResidentList };
