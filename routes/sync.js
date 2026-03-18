const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/syncController');
const auth = require('../middleware/auth');
const { requireWriteAccess, requireRole } = require('../middleware/roleCheck');

router.use(auth);

// ── Existing queue endpoints ─────────────────────────────────────────────
router.get('/pending',         ctrl.getPending);
router.post('/queue',          requireWriteAccess, ctrl.addToQueue);
router.patch('/:id/synced',    requireWriteAccess, ctrl.markSynced);

// ── NEW: Batch sync from offline queue ───────────────────────────────────
// Accepts array of Dexie offline records, processes CREATE/UPDATE/DELETE
// and returns { synced: [...], conflicts: [...] }
router.post('/batch', requireWriteAccess, ctrl.processBatch);

// ── Analytics endpoints (LGU read-only + admins) ─────────────────────────
router.get('/analytics',        requireRole('super_admin', 'lgu_viewer', 'barangay_admin'), ctrl.getAnalytics);
router.post('/analytics/compute', requireRole('super_admin'), ctrl.computeAnalytics);

module.exports = router;
