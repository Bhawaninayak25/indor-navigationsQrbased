require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User        = require('./models/User.model');
const Building    = require('./models/Building.model');
const Floor       = require('./models/Floor.model');
const Location    = require('./models/Location.model');
const QRCode      = require('./models/QRCode.model');
const ScanHistory = require('./models/ScanHistory.model');

const qrcode = require('qrcode');

async function generateQRImage(payload) {
  return qrcode.toDataURL(JSON.stringify(payload), {
    errorCorrectionLevel: 'H',
    width: 300,
    margin: 2,
    color: { dark: '#1e293b', light: '#f8fafc' },
  });
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // ── Clean existing data ──────────────────────────────────────────────────
  await Promise.all([
    User.deleteMany({}),
    Building.deleteMany({}),
    Floor.deleteMany({}),
    Location.deleteMany({}),
    QRCode.deleteMany({}),
    ScanHistory.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // ── Users ────────────────────────────────────────────────────────────────
  const adminUser = await User.create({
    username: 'admin',
    email: 'admin@navigator.com',
    password: 'admin123',
    role: 'admin',
  });

  const visitor = await User.create({
    username: 'visitor1',
    email: 'visitor@navigator.com',
    password: 'visitor123',
    role: 'visitor',
  });
  console.log('👤 Users created  →  admin@navigator.com / admin123');

  // ── Building ─────────────────────────────────────────────────────────────
  const building = await Building.create({
    name: 'TechPark Tower A',
    address: '12 Innovation Drive, Chennai, Tamil Nadu 600001',
    description: 'A modern 3-floor tech office building with conference rooms, labs, and cafeteria.',
    createdBy: adminUser._id,
  });
  console.log(`🏢 Building created → ${building.name}`);

  // ── Floors ───────────────────────────────────────────────────────────────
  const groundFloor = await Floor.create({ buildingId: building._id, floorNumber: 0, name: 'Ground Floor' });
  const firstFloor  = await Floor.create({ buildingId: building._id, floorNumber: 1, name: 'First Floor' });
  const secondFloor = await Floor.create({ buildingId: building._id, floorNumber: 2, name: 'Second Floor' });
  console.log('🏗️  3 Floors created');

  // ── Ground Floor Locations ────────────────────────────────────────────────
  // Layout on 800×600 SVG canvas
  const gEntrance    = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Main Entrance',     xCoordinate: 400, yCoordinate: 560, type: 'entrance',   description: 'Main entrance of the building' });
  const gReception   = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Reception',         xCoordinate: 400, yCoordinate: 460, type: 'reception',  description: 'Front desk and visitor registration' });
  const gSecurity    = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Security Desk',     xCoordinate: 250, yCoordinate: 460, type: 'room',       description: 'Security check-in point' });
  const gLobby       = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Main Lobby',        xCoordinate: 400, yCoordinate: 370, type: 'room',       description: 'Open lobby area with seating' });
  const gCafeteria   = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Cafeteria',         xCoordinate: 150, yCoordinate: 300, type: 'room',       description: 'Food court and dining area' });
  const gRestroom_G  = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Restroom (G)',      xCoordinate: 600, yCoordinate: 370, type: 'restroom',   description: 'Ground floor restrooms' });
  const gElevator    = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Elevator (G)',      xCoordinate: 400, yCoordinate: 200, type: 'elevator',   description: 'Elevator to upper floors' });
  const gStairs      = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Staircase (G)',     xCoordinate: 550, yCoordinate: 200, type: 'stairs',     description: 'Staircase to all floors' });
  const gConference1 = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Conference Hall A', xCoordinate: 150, yCoordinate: 150, type: 'room',       description: 'Large conference hall, capacity 50' });
  const gExit        = await Location.create({ floorId: groundFloor._id, buildingId: building._id, name: 'Emergency Exit (G)',xCoordinate: 700, yCoordinate: 560, type: 'exit',       description: 'Emergency exit - south side' });

  // Ground floor connections (undirected — add both ways)
  const gConnections = [
    [gEntrance,    gReception,   15],
    [gEntrance,    gSecurity,    20],
    [gReception,   gLobby,       20],
    [gReception,   gSecurity,    15],
    [gLobby,       gCafeteria,   40],
    [gLobby,       gRestroom_G,  25],
    [gLobby,       gElevator,    30],
    [gLobby,       gStairs,      35],
    [gElevator,    gConference1, 30],
    [gStairs,      gConference1, 25],
    [gEntrance,    gExit,        30],
    [gRestroom_G,  gStairs,      20],
  ];

  for (const [a, b, dist] of gConnections) {
    await Location.findByIdAndUpdate(a._id, { $push: { connections: { locationId: b._id, distance: dist } } });
    await Location.findByIdAndUpdate(b._id, { $push: { connections: { locationId: a._id, distance: dist } } });
  }

  // ── First Floor Locations ─────────────────────────────────────────────────
  const f1Elevator  = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Elevator (F1)',     xCoordinate: 400, yCoordinate: 200, type: 'elevator',  description: 'Elevator landing - first floor' });
  const f1Stairs    = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Staircase (F1)',    xCoordinate: 550, yCoordinate: 200, type: 'stairs',    description: 'Staircase landing - first floor' });
  const f1Hallway   = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Main Hallway F1',   xCoordinate: 400, yCoordinate: 320, type: 'room',      description: 'Main corridor on first floor' });
  const f1Room101   = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Room 101',          xCoordinate: 150, yCoordinate: 150, type: 'room',      description: 'Software Development Lab' });
  const f1Room102   = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Room 102',          xCoordinate: 300, yCoordinate: 100, type: 'room',      description: 'UI/UX Design Studio' });
  const f1Room103   = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Room 103',          xCoordinate: 500, yCoordinate: 100, type: 'room',      description: 'Data Science Lab' });
  const f1Room104   = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Room 104',          xCoordinate: 650, yCoordinate: 150, type: 'room',      description: 'Cloud Infrastructure Room' });
  const f1Restroom  = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Restroom (F1)',     xCoordinate: 650, yCoordinate: 380, type: 'restroom',  description: 'First floor restrooms' });
  const f1Pantry    = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Pantry F1',         xCoordinate: 150, yCoordinate: 400, type: 'room',      description: 'Pantry and coffee station' });
  const f1Meeting1  = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Meeting Room 1A',   xCoordinate: 200, yCoordinate: 480, type: 'room',      description: 'Small meeting room, capacity 8' });
  const f1Meeting2  = await Location.create({ floorId: firstFloor._id, buildingId: building._id, name: 'Meeting Room 1B',   xCoordinate: 400, yCoordinate: 480, type: 'room',      description: 'Medium meeting room, capacity 12' });

  const f1Connections = [
    [f1Elevator,  f1Hallway,   20],
    [f1Stairs,    f1Hallway,   25],
    [f1Hallway,   f1Room101,   35],
    [f1Hallway,   f1Room102,   25],
    [f1Hallway,   f1Room103,   30],
    [f1Hallway,   f1Room104,   40],
    [f1Hallway,   f1Restroom,  20],
    [f1Hallway,   f1Pantry,    30],
    [f1Hallway,   f1Meeting1,  25],
    [f1Hallway,   f1Meeting2,  15],
    [f1Room101,   f1Room102,   20],
    [f1Pantry,    f1Meeting1,  15],
  ];

  for (const [a, b, dist] of f1Connections) {
    await Location.findByIdAndUpdate(a._id, { $push: { connections: { locationId: b._id, distance: dist } } });
    await Location.findByIdAndUpdate(b._id, { $push: { connections: { locationId: a._id, distance: dist } } });
  }

  // ── Second Floor Locations ────────────────────────────────────────────────
  const f2Elevator  = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Elevator (F2)',     xCoordinate: 400, yCoordinate: 200, type: 'elevator',  description: 'Elevator landing - second floor' });
  const f2Stairs    = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Staircase (F2)',    xCoordinate: 550, yCoordinate: 200, type: 'stairs',    description: 'Staircase landing - second floor' });
  const f2Hallway   = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Main Hallway F2',   xCoordinate: 400, yCoordinate: 320, type: 'room',      description: 'Main corridor on second floor' });
  const f2Room201   = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Room 201 - CEO',    xCoordinate: 150, yCoordinate: 120, type: 'room',      description: 'CEO Office' });
  const f2Room202   = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Room 202 - HR',     xCoordinate: 300, yCoordinate: 100, type: 'room',      description: 'Human Resources Department' });
  const f2Room203   = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Room 203 - Finance',xCoordinate: 500, yCoordinate: 100, type: 'room',      description: 'Finance & Accounts Department' });
  const f2BoardRoom = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Board Room',        xCoordinate: 650, yCoordinate: 150, type: 'room',      description: 'Executive boardroom, capacity 20' });
  const f2Restroom  = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Restroom (F2)',     xCoordinate: 650, yCoordinate: 380, type: 'restroom',  description: 'Second floor restrooms' });
  const f2Lounge    = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Executive Lounge',  xCoordinate: 150, yCoordinate: 420, type: 'room',      description: 'Executive waiting lounge' });
  const f2Terrace   = await Location.create({ floorId: secondFloor._id, buildingId: building._id, name: 'Terrace',           xCoordinate: 400, yCoordinate: 520, type: 'exit',      description: 'Open-air terrace / break area' });

  const f2Connections = [
    [f2Elevator,  f2Hallway,   20],
    [f2Stairs,    f2Hallway,   25],
    [f2Hallway,   f2Room201,   40],
    [f2Hallway,   f2Room202,   30],
    [f2Hallway,   f2Room203,   35],
    [f2Hallway,   f2BoardRoom, 40],
    [f2Hallway,   f2Restroom,  20],
    [f2Hallway,   f2Lounge,    35],
    [f2Hallway,   f2Terrace,   30],
    [f2Room201,   f2BoardRoom, 30],
    [f2Lounge,    f2Terrace,   25],
  ];

  for (const [a, b, dist] of f2Connections) {
    await Location.findByIdAndUpdate(a._id, { $push: { connections: { locationId: b._id, distance: dist } } });
    await Location.findByIdAndUpdate(b._id, { $push: { connections: { locationId: a._id, distance: dist } } });
  }

  console.log(`📍 ${10 + 11 + 10} Locations created across 3 floors`);

  // ── Generate QR codes for all locations ───────────────────────────────────
  const allLocations = await Location.find({ buildingId: building._id })
    .populate('floorId', 'name floorNumber')
    .populate('buildingId', 'name');

  const qrDocs = [];
  for (const loc of allLocations) {
    const payload = {
      locationId: loc._id,
      name: loc.name,
      type: loc.type,
      floor: loc.floorId?.floorNumber,
      building: loc.buildingId?.name,
    };
    const qrImage = await generateQRImage(payload);
    qrDocs.push({ locationId: loc._id, qrData: JSON.stringify(payload), qrImage });
  }
  await QRCode.insertMany(qrDocs);
  console.log(`📱 ${qrDocs.length} QR codes generated`);

  // ── Scan History (realistic dummy activity) ───────────────────────────────
  const scanLocations = [gEntrance, gReception, gLobby, gCafeteria, f1Elevator, f1Room101, f1Room102, f1Hallway, f2Elevator, f2BoardRoom, f2Hallway, f1Meeting1];
  const now = new Date();
  const scanDocs = [];

  // Last 7 days of scan data
  for (let day = 6; day >= 0; day--) {
    const scansPerDay = Math.floor(Math.random() * 8) + 3;
    for (let s = 0; s < scansPerDay; s++) {
      const loc = scanLocations[Math.floor(Math.random() * scanLocations.length)];
      const scanDate = new Date(now);
      scanDate.setDate(scanDate.getDate() - day);
      scanDate.setHours(Math.floor(Math.random() * 10) + 8);
      scanDate.setMinutes(Math.floor(Math.random() * 60));
      scanDocs.push({
        userId: Math.random() > 0.5 ? visitor._id : null,
        locationId: loc._id,
        scannedAt: scanDate,
        userAgent: 'Mozilla/5.0 (Mobile)',
      });
    }
  }

  await ScanHistory.insertMany(scanDocs);
  console.log(`📊 ${scanDocs.length} scan history records created`);

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log('\n══════════════════════════════════════════════');
  console.log('✅  SEED COMPLETE');
  console.log('══════════════════════════════════════════════');
  console.log(`  Building  : ${building.name}`);
  console.log(`  Floors    : Ground, First, Second`);
  console.log(`  Locations : ${allLocations.length}`);
  console.log(`  QR Codes  : ${qrDocs.length}`);
  console.log(`  Scans     : ${scanDocs.length}`);
  console.log('──────────────────────────────────────────────');
  console.log('  Admin Login:');
  console.log('    Email   : admin@navigator.com');
  console.log('    Password: admin123');
  console.log('══════════════════════════════════════════════\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
