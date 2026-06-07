const QRCode = require('qrcode');
const QRCodeModel = require('../models/QRCode.model');
const Location = require('../models/Location.model');
const ScanHistory = require('../models/ScanHistory.model');

// POST /api/qr/generate/:locationId
const generateQR = async (req, res) => {
  try {
    const location = await Location.findById(req.params.locationId)
      .populate('floorId', 'name floorNumber')
      .populate('buildingId', 'name');
    if (!location) return res.status(404).json({ message: 'Location not found' });

    const qrPayload = JSON.stringify({
      locationId: location._id,
      name: location.name,
      type: location.type,
      floor: location.floorId?.floorNumber,
      building: location.buildingId?.name,
    });

    const qrImage = await QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'H',
      width: 300,
      margin: 2,
      color: { dark: '#1e293b', light: '#f8fafc' },
    });

    // Upsert — one QR per location
    const record = await QRCodeModel.findOneAndUpdate(
      { locationId: location._id },
      { qrData: qrPayload, qrImage },
      { upsert: true, new: true }
    );

    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/qr/:locationId
const getQR = async (req, res) => {
  try {
    const record = await QRCodeModel.findOne({ locationId: req.params.locationId });
    if (!record) return res.status(404).json({ message: 'QR code not found. Generate it first.' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/qr/scan  — record a scan and return location info
const scanQR = async (req, res) => {
  try {
    const { qrData } = req.body;
    let parsed;
    try {
      parsed = JSON.parse(qrData);
    } catch {
      return res.status(400).json({ message: 'Invalid QR payload' });
    }

    const location = await Location.findById(parsed.locationId)
      .populate('floorId', 'name floorNumber mapImage')
      .populate('buildingId', 'name address');

    if (!location) return res.status(404).json({ message: 'Location not found' });

    // Record scan
    await ScanHistory.create({
      userId: req.user?._id || null,
      locationId: location._id,
      userAgent: req.headers['user-agent'] || '',
    });

    res.json({ location });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { generateQR, getQR, scanQR };
