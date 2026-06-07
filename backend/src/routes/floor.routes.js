const router = require('express').Router();
const {
  getFloors, getFloor, createFloor, updateFloor, deleteFloor,
} = require('../controllers/floor.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.get('/', getFloors);
router.get('/:id', getFloor);
router.post('/', protect, adminOnly, createFloor);
router.put('/:id', protect, adminOnly, updateFloor);
router.delete('/:id', protect, adminOnly, deleteFloor);

module.exports = router;
