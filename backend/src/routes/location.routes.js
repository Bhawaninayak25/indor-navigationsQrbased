const router = require('express').Router();
const {
  getLocations, getLocation, createLocation, updateLocation, deleteLocation, connectLocations,
} = require('../controllers/location.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.get('/', getLocations);
router.get('/:id', getLocation);
router.post('/', protect, adminOnly, createLocation);
router.put('/:id', protect, adminOnly, updateLocation);
router.delete('/:id', protect, adminOnly, deleteLocation);
router.post('/:id/connect', protect, adminOnly, connectLocations);

module.exports = router;
