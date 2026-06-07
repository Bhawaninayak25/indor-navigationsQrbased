const Location = require('../models/Location.model');
const { buildGraph, dijkstra, aStar, generateInstructions } = require('../utils/navigation');

// POST /api/navigation/find-route
const findRoute = async (req, res) => {
  try {
    const { start, destination, algorithm = 'dijkstra' } = req.body;

    if (!start || !destination) {
      return res.status(400).json({ message: 'start and destination are required' });
    }
    if (start === destination) {
      return res.status(400).json({ message: 'start and destination must be different' });
    }

    // Load all locations for both buildings/floors involved
    const startLoc  = await Location.findById(start);
    const endLoc    = await Location.findById(destination);

    if (!startLoc) return res.status(404).json({ message: 'Start location not found' });
    if (!endLoc)   return res.status(404).json({ message: 'Destination not found' });

    // Load all locations in the same building (covers multi-floor)
    const locations = await Location.find({ buildingId: startLoc.buildingId });
    const graph = buildGraph(locations);

    let result;
    if (algorithm === 'astar') {
      result = aStar(graph, start, destination);
    } else {
      result = dijkstra(graph, start, destination);
    }

    if (!result) {
      return res.status(404).json({ message: 'No route found between these locations' });
    }

    // Enrich path with location details
    const enrichedPath = result.path.map((id) => {
      const node = graph[id];
      return { id, name: node?.name, type: node?.type, floorId: node?.floorId };
    });

    const instructions = generateInstructions(result.path, graph);

    res.json({
      path: enrichedPath,
      totalDistance: result.totalDistance,
      algorithm,
      instructions,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { findRoute };
