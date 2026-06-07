const mongoose = require('mongoose');

const floorSchema = new mongoose.Schema(
  {
    buildingId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true },
    floorNumber: { type: Number, required: true },
    name:        { type: String, required: true },
    mapImage:    { type: String, default: '' }, // base64 or URL
  },
  { timestamps: true }
);

floorSchema.index({ buildingId: 1, floorNumber: 1 }, { unique: true });

module.exports = mongoose.model('Floor', floorSchema);
