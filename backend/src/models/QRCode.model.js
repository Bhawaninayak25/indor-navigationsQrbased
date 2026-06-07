const mongoose = require('mongoose');

const qrCodeSchema = new mongoose.Schema(
  {
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Location', required: true, unique: true },
    qrData:     { type: String, required: true },  // encoded JSON string
    qrImage:    { type: String, required: true },  // base64 PNG data URL
  },
  { timestamps: true }
);

module.exports = mongoose.model('QRCode', qrCodeSchema);
