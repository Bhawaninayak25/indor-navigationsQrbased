const router = require('express').Router();
const { findRoute } = require('../controllers/navigation.controller');

router.post('/find-route', findRoute);

module.exports = router;
