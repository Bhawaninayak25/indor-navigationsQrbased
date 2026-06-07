const Building = require('../models/Building.model');

// GET /api/buildings
const getBuildings = async (req, res) => {
  try {
    const buildings = await Building.find().sort({ createdAt: -1 });
    res.json(buildings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/buildings/:id
const getBuilding = async (req, res) => {
  try {
    const building = await Building.findById(req.params.id);
    if (!building) return res.status(404).json({ message: 'Building not found' });
    res.json(building);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/buildings
const createBuilding = async (req, res) => {
  try {
    const { name, address, description } = req.body;
    const building = await Building.create({ name, address, description, createdBy: req.user._id });
    res.status(201).json(building);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/buildings/:id
const updateBuilding = async (req, res) => {
  try {
    const building = await Building.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!building) return res.status(404).json({ message: 'Building not found' });
    res.json(building);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/buildings/:id
const deleteBuilding = async (req, res) => {
  try {
    const building = await Building.findByIdAndDelete(req.params.id);
    if (!building) return res.status(404).json({ message: 'Building not found' });
    res.json({ message: 'Building deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getBuildings, getBuilding, createBuilding, updateBuilding, deleteBuilding };
