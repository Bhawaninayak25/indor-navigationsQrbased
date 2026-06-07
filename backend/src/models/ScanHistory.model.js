const mongoose = require('mongoose');

const scanHistorySchema = new mongoose.Schema(
  {
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Location', required: true },
    scannedAt:  { type: Date, default: Date.now },
    userAgent:  { type: String, default: '' },
  },
  { timestamps: false }
);

scanHistorySchema.index({ scannedAt: -1 });
scanHistorySchema.index({ locationId: 1 });

module.exports = mongoose.model('ScanHistory', scanHistorySchema);
