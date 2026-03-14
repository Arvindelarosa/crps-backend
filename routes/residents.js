const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const ctrl = require('../controllers/residentController');
const auth = require('../middleware/auth');
const { requireMinRole } = require('../middleware/roleCheck');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads/photos')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.use(auth);
router.get('/', ctrl.getAll);
router.get('/deleted', requireMinRole('barangay_admin'), ctrl.getDeleted);
router.get('/:id', ctrl.getById);
router.post('/', requireMinRole('encoder'), upload.single('profile_photo'), ctrl.create);
router.put('/:id', requireMinRole('encoder'), upload.single('profile_photo'), ctrl.update);
router.delete('/:id', requireMinRole('barangay_admin'), ctrl.softDelete);
router.post('/:id/restore', requireMinRole('barangay_admin'), ctrl.restore);

module.exports = router;
