const router = require('express').Router();
const {
  getBuildings, getBuilding, createBuilding, updateBuilding, deleteBuilding,
} = require('../controllers/building.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.get('/', getBuildings);
router.get('/:id', getBuilding);
router.post('/', protect, adminOnly, createBuilding);
router.put('/:id', protect, adminOnly, updateBuilding);
router.delete('/:id', protect, adminOnly, deleteBuilding);

module.exports = router;
