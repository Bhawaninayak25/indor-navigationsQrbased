const Location = require('../models/Location.model');

// GET /api/locations?floorId=xxx&buildingId=xxx
const getLocations = async (req, res) => {
  try {
    const filter = {};
    if (req.query.floorId)    filter.floorId = req.query.floorId;
    if (req.query.buildingId) filter.buildingId = req.query.buildingId;
    const locations = await Location.find(filter).populate('floorId', 'name floorNumber').sort({ name: 1 });
    res.json(locations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/locations/:id
const getLocation = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id)
      .populate('floorId', 'name floorNumber mapImage')
      .populate('buildingId', 'name address')
      .populate('connections.locationId', 'name xCoordinate yCoordinate type');
    if (!location) return res.status(404).json({ message: 'Location not found' });
    res.json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/locations
const createLocation = async (req, res) => {
  try {
    const { floorId, buildingId, name, xCoordinate, yCoordinate, type, description, connections } = req.body;
    const location = await Location.create({ floorId, buildingId, name, xCoordinate, yCoordinate, type, description, connections });
    res.status(201).json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/locations/:id
const updateLocation = async (req, res) => {
  try {
    const location = await Location.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!location) return res.status(404).json({ message: 'Location not found' });
    res.json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/locations/:id
const deleteLocation = async (req, res) => {
  try {
    const location = await Location.findByIdAndDelete(req.params.id);
    if (!location) return res.status(404).json({ message: 'Location not found' });
    res.json({ message: 'Location deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/locations/:id/connect  — add/remove adjacency connections
const connectLocations = async (req, res) => {
  try {
    const { targetId, distance = 1, remove = false } = req.body;
    const location = await Location.findById(req.params.id);
    if (!location) return res.status(404).json({ message: 'Location not found' });

    if (remove) {
      location.connections = location.connections.filter(
        (c) => c.locationId.toString() !== targetId
      );
    } else {
      const alreadyExists = location.connections.some(
        (c) => c.locationId.toString() === targetId
      );
      if (!alreadyExists) {
        location.connections.push({ locationId: targetId, distance });
      }
    }

    await location.save();
    res.json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLocations, getLocation, createLocation, updateLocation, deleteLocation, connectLocations };
