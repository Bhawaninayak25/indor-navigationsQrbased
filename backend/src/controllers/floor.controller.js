const Floor = require('../models/Floor.model');

// GET /api/floors?buildingId=xxx
const getFloors = async (req, res) => {
  try {
    const filter = req.query.buildingId ? { buildingId: req.query.buildingId } : {};
    const floors = await Floor.find(filter).sort({ floorNumber: 1 });
    res.json(floors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/floors/:id
const getFloor = async (req, res) => {
  try {
    const floor = await Floor.findById(req.params.id).populate('buildingId', 'name');
    if (!floor) return res.status(404).json({ message: 'Floor not found' });
    res.json(floor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/floors
const createFloor = async (req, res) => {
  try {
    const { buildingId, floorNumber, name, mapImage } = req.body;
    const floor = await Floor.create({ buildingId, floorNumber, name, mapImage });
    res.status(201).json(floor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/floors/:id
const updateFloor = async (req, res) => {
  try {
    const floor = await Floor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!floor) return res.status(404).json({ message: 'Floor not found' });
    res.json(floor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/floors/:id
const deleteFloor = async (req, res) => {
  try {
    const floor = await Floor.findByIdAndDelete(req.params.id);
    if (!floor) return res.status(404).json({ message: 'Floor not found' });
    res.json({ message: 'Floor deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getFloors, getFloor, createFloor, updateFloor, deleteFloor };
