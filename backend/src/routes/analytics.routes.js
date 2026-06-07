const router = require('express').Router();
const { getAnalytics } = require('../controllers/analytics.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.get('/', protect, adminOnly, getAnalytics);

module.exports = router;
