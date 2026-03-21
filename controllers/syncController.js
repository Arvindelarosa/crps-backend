const { SyncQueue, SyncLog, Resident, Household, Barangay } = require('../models');
const { requireWriteAccess } = require('../middleware/roleCheck');
const { v4: uuidv4 } = require('uuid');

// ── Existing Queue Ops ───────────────────────────────────────────────────────

const getPending = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.query.barangay_id;
    const where = { is_synced: 0 };
    if (bId) where.barangay_id = bId;
    const items = await SyncQueue.findAll({ where, order: [['created_at', 'ASC']] });
    return res.json({ success: true, data: items });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const markSynced = async (req, res) => {
  try {
    await SyncQueue.update({ is_synced: 1 }, { where: { id: req.params.id } });
    return res.json({ success: true, message: 'Marked synced' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const addToQueue = async (req, res) => {
  try {
    const bId = req.user.role !== 'super_admin' ? req.user.barangay_id : req.body.barangay_id;
    const item = await SyncQueue.create({ ...req.body, barangay_id: bId });
    return res.status(201).json({ success: true, data: item });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── New: Batch Sync Endpoint ─────────────────────────────────────────────────

/**
 * POST /api/v1/sync/batch
 * Accepts a batch of pending offline operations from the client Dexie queue.
 * Each record: { id (client queue id), entity, method, endpoint, payload, client_sync_id }
 * Returns: { synced: [client_ids], conflicts: [{ id, reason }] }
 */
const processBatch = async (req, res) => {
  const records = req.body.records;
  if (!Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ success: false, message: 'No records provided' });
  }

  const synced    = [];
  const conflicts = [];
  const barangay_id = req.user.barangay_id;
  const user_id     = req.user.id;

  for (const record of records) {
    try {
      const { id: clientId, entity, method, payload, client_sync_id } = record;
      let result = null;
      let syncStatus = 'synced';
      let conflictData = null;

      // ── Resident sync ─────────────────────────────────────────────────────
      if (entity === 'resident' || endpoint_matches(record.endpoint, '/residents')) {
        if (method === 'POST') {
          // Check for duplicate sync_id (idempotency)
          if (client_sync_id) {
            const exists = await Resident.findOne({ where: { sync_id: client_sync_id } });
            if (exists) { synced.push(clientId); continue; } // Already synced
          }
          result = await Resident.create({
            ...payload,
            barangay_id: barangay_id, // always enforce barangay scope
            sync_id: client_sync_id || uuidv4(),
            sync_status: 'synced',
            client_created_at: payload.created_at || new Date(),
            last_synced_at: new Date(),
            created_by: user_id,
          });
        } else if (method === 'PUT' || method === 'PATCH') {
          const existing = await Resident.findOne({
            where: { sync_id: client_sync_id, barangay_id }
          });
          if (!existing) {
            conflicts.push({ id: clientId, reason: 'Record not found on server — may have been deleted' });
            syncStatus = 'conflict';
            conflictData = { client: payload, server: null };
          } else {
            // Server-wins conflict check: compare updated_at timestamps
            const serverUpdated = new Date(existing.updated_at).getTime();
            const clientUpdated = payload.updated_at ? new Date(payload.updated_at).getTime() : 0;
            if (serverUpdated > clientUpdated) {
              conflicts.push({ id: clientId, reason: 'Server record is newer — server version retained', server_data: existing });
              syncStatus = 'conflict';
              conflictData = { client: payload, server: existing.toJSON() };
            } else {
              await existing.update({ ...payload, last_synced_at: new Date(), sync_status: 'synced', updated_by: user_id });
              result = existing;
            }
          }
        } else if (method === 'DELETE') {
          const toDelete = await Resident.findOne({ where: { sync_id: client_sync_id, barangay_id } });
          if (toDelete) await toDelete.update({ is_deleted: 1, deleted_at: new Date(), deleted_by: user_id });
          result = { deleted: true };
        }
      }

      // ── Write to SyncLog ─────────────────────────────────────────────────
      await SyncLog.create({
        barangay_id,
        user_id,
        entity: entity || 'unknown',
        operation: method_to_operation(method),
        record_id: result?.id || null,
        client_sync_id: client_sync_id || null,
        status: syncStatus,
        conflict_data: conflictData,
        payload,
      });

      if (syncStatus === 'synced') synced.push(clientId);

    } catch (err) {
      console.error(`Batch sync error for client record ${record?.id}:`, err.message);
      conflicts.push({ id: record?.id, reason: err.message });

      // Log failure
      try {
        await SyncLog.create({
          barangay_id: req.user.barangay_id,
          user_id: req.user.id,
          entity: record?.entity || 'unknown',
          operation: method_to_operation(record?.method),
          status: 'failed',
          payload: record?.payload,
          error_message: err.message,
        });
      } catch (_) { /* Don't fail on log error */ }
    }
  }

  return res.json({ success: true, synced, conflicts });
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const method_to_operation = (method) => {
  if (!method) return 'CREATE';
  const m = method.toUpperCase();
  if (m === 'POST')   return 'CREATE';
  if (m === 'DELETE') return 'DELETE';
  return 'UPDATE';
};

const endpoint_matches = (endpoint, path) =>
  typeof endpoint === 'string' && endpoint.includes(path);

// ── Analytics Compute (on-demand) ────────────────────────────────────────────
const { BarangayAnalytics, sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

const computeAnalytics = async (req, res) => {
  try {
    const barangays = await Barangay.findAll();
    const today = new Date().toISOString().split('T')[0];

    for (const brgy of barangays) {
      const [row] = await sequelize.query(`
        SELECT
          COUNT(*)                              AS total_residents,
          SUM(gender = 'male')                  AS male_count,
          SUM(gender = 'female')                AS female_count,
          SUM(is_senior_citizen = 1)            AS senior_citizens,
          SUM(is_pwd = 1)                       AS pwd_count,
          SUM(is_solo_parent = 1)               AS solo_parents,
          SUM(is_registered_voter = 1)          AS registered_voters,
          SUM(is_student = 1)                   AS students,
          SUM(is_ofw = 1)                       AS ofw_count,
          SUM(is_4ps_beneficiary = 1)           AS four_ps_beneficiaries,
          SUM(is_indigenous_people = 1)         AS indigenous_people,
          SUM(is_unemployed = 1)                AS unemployed_count
        FROM residents
        WHERE barangay_id = :bId AND is_deleted = 0 AND is_active = 1
      `, { replacements: { bId: brgy.id }, type: QueryTypes.SELECT });

      const [houseRow] = await sequelize.query(`
        SELECT COUNT(*) AS total_households FROM households WHERE barangay_id = :bId
      `, { replacements: { bId: brgy.id }, type: QueryTypes.SELECT });

      await BarangayAnalytics.upsert({
        barangay_id: brgy.id,
        report_date: today,
        ...row,
        total_households: houseRow?.total_households || 0,
        computed_at: new Date(),
      });
    }

    return res.json({ success: true, message: `Analytics computed for ${barangays.length} barangays` });
  } catch (err) {
    console.error('Analytics compute error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const { Barangay, sequelize } = require('../models');
    
    // Live, real-time join aggregation for all barangays in Mamburao
    const data = await sequelize.query(`
      SELECT 
        b.id as barangay_id,
        b.barangay_name,
        b.barangay_code,
        COUNT(DISTINCT r.id) as total_residents,
        COUNT(DISTINCT h.id) as total_households,
        SUM(CASE WHEN r.is_senior_citizen = 1 THEN 1 ELSE 0 END) as senior_citizens,
        SUM(CASE WHEN r.is_pwd = 1 THEN 1 ELSE 0 END) as pwd_count,
        SUM(CASE WHEN r.is_solo_parent = 1 THEN 1 ELSE 0 END) as solo_parents,
        SUM(CASE WHEN r.is_registered_voter = 1 THEN 1 ELSE 0 END) as registered_voters,
        SUM(CASE WHEN r.is_indigenous_people = 1 THEN 1 ELSE 0 END) as indigenous_people,
        SUM(CASE WHEN h.socioeconomic_status = 'Indigent' THEN 1 ELSE 0 END) as indigent_households,
        SUM(CASE WHEN r.is_4ps_beneficiary = 1 THEN 1 ELSE 0 END) as four_ps_beneficiaries
      FROM barangays b
      LEFT JOIN residents r ON b.id = r.barangay_id AND r.is_deleted = 0 AND r.is_active = 1
      LEFT JOIN households h ON b.id = h.barangay_id AND h.is_deleted = 0
      GROUP BY b.id, b.barangay_name, b.barangay_code
      ORDER BY b.barangay_name ASC
    `, { type: require('sequelize').QueryTypes.SELECT });

    // Format for frontend (Barangay ID and name nested)
    const formattedData = data.map(row => ({
      ...row,
      Barangay: { barangay_name: row.barangay_name, barangay_code: row.barangay_code }
    }));

    return res.json({ success: true, data: formattedData });
  } catch (err) {
    console.error('Live Analytics Error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getPending, markSynced, addToQueue, processBatch, computeAnalytics, getAnalytics };
