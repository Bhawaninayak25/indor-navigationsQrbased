const ScanHistory = require('../models/ScanHistory.model');
const Building = require('../models/Building.model');
const Floor = require('../models/Floor.model');
const Location = require('../models/Location.model');
const QRCodeModel = require('../models/QRCode.model');

// GET /api/analytics
const getAnalytics = async (req, res) => {
  try {
    const [totalBuildings, totalFloors, totalLocations, totalScans] = await Promise.all([
      Building.countDocuments(),
      Floor.countDocuments(),
      Location.countDocuments(),
      ScanHistory.countDocuments(),
    ]);

    // Most scanned locations (top 10)
    const topLocations = await ScanHistory.aggregate([
      { $group: { _id: '$locationId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'locations',
          localField: '_id',
          foreignField: '_id',
          as: 'location',
        },
      },
      { $unwind: { path: '$location', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          count: 1,
          name: '$location.name',
          type: '$location.type',
        },
      },
    ]);

    // Daily scans for the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyScans = await ScanHistory.aggregate([
      { $match: { scannedAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$scannedAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Weekly scans for the last 4 weeks
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

    const weeklyScans = await ScanHistory.aggregate([
      { $match: { scannedAt: { $gte: fourWeeksAgo } } },
      {
        $group: {
          _id: { $week: '$scannedAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Recent scan history (last 20)
    const recentScans = await ScanHistory.find()
      .sort({ scannedAt: -1 })
      .limit(20)
      .populate('locationId', 'name type')
      .populate('userId', 'username');

    res.json({
      summary: { totalBuildings, totalFloors, totalLocations, totalScans },
      topLocations,
      dailyScans,
      weeklyScans,
      recentScans,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAnalytics };
