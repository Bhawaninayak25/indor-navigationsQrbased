const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    floorId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Floor', required: true },
    buildingId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true },
    name:        { type: String, required: true, trim: true },
    xCoordinate: { type: Number, required: true },
    yCoordinate: { type: Number, required: true },
    type: {
      type: String,
      enum: ['entrance', 'reception', 'elevator', 'stairs', 'room', 'exit', 'restroom', 'other'],
      default: 'room',
    },
    description: { type: String, default: '' },
    // Adjacency list for graph-based navigation: array of { locationId, distance }
    connections: [
      {
        locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
        distance:   { type: Number, default: 1 },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Location', locationSchema);
