const router = require('express').Router();
const { generateQR, getQR, scanQR } = require('../controllers/qr.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.post('/generate/:locationId', protect, adminOnly, generateQR);
router.get('/:locationId', getQR);
router.post('/scan', scanQR); // public — no auth required to scan

module.exports = router;
