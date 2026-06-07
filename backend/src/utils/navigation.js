/**
 * Navigation algorithms: Dijkstra & A*
 * Works on an adjacency map built from Location documents.
 */

/**
 * Build a graph map from an array of location documents.
 * Returns: { [locationId]: { x, y, connections: [{ id, distance }] } }
 */
const buildGraph = (locations) => {
  const graph = {};
  for (const loc of locations) {
    graph[loc._id.toString()] = {
      id: loc._id.toString(),
      name: loc.name,
      type: loc.type,
      x: loc.xCoordinate,
      y: loc.yCoordinate,
      floorId: loc.floorId?.toString() || loc.floorId,
      connections: loc.connections.map((c) => ({
        id: c.locationId.toString(),
        distance: c.distance,
      })),
    };
  }
  return graph;
};

/**
 * Dijkstra shortest path
 */
const dijkstra = (graph, startId, endId) => {
  const dist = {};
  const prev = {};
  const visited = new Set();
  const queue = new Set(Object.keys(graph));

  for (const id of queue) dist[id] = Infinity;
  dist[startId] = 0;

  while (queue.size > 0) {
    // Pick unvisited node with smallest dist
    let u = null;
    for (const id of queue) {
      if (u === null || dist[id] < dist[u]) u = id;
    }

    if (u === endId) break;
    if (dist[u] === Infinity) break;

    queue.delete(u);
    visited.add(u);

    const node = graph[u];
    if (!node) continue;

    for (const { id: v, distance } of node.connections) {
      if (visited.has(v)) continue;
      const alt = dist[u] + distance;
      if (alt < dist[v]) {
        dist[v] = alt;
        prev[v] = u;
      }
    }
  }

  // Reconstruct path
  const path = [];
  let current = endId;
  while (current) {
    path.unshift(current);
    current = prev[current];
  }

  if (path[0] !== startId) return null; // no path found
  return { path, totalDistance: dist[endId] };
};

/**
 * Euclidean heuristic for A*
 */
const heuristic = (a, b) => {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
};

/**
 * A* shortest path
 */
const aStar = (graph, startId, endId) => {
  const openSet = new Set([startId]);
  const prev = {};
  const gScore = {};
  const fScore = {};

  for (const id of Object.keys(graph)) {
    gScore[id] = Infinity;
    fScore[id] = Infinity;
  }
  gScore[startId] = 0;
  fScore[startId] = heuristic(graph[startId], graph[endId]);

  while (openSet.size > 0) {
    // Node with lowest fScore
    let current = null;
    for (const id of openSet) {
      if (current === null || fScore[id] < fScore[current]) current = id;
    }

    if (current === endId) {
      const path = [];
      let node = endId;
      while (node) {
        path.unshift(node);
        node = prev[node];
      }
      return { path, totalDistance: gScore[endId] };
    }

    openSet.delete(current);
    const node = graph[current];
    if (!node) continue;

    for (const { id: neighbor, distance } of node.connections) {
      const tentativeG = gScore[current] + distance;
      if (tentativeG < gScore[neighbor]) {
        prev[neighbor] = current;
        gScore[neighbor] = tentativeG;
        fScore[neighbor] = tentativeG + heuristic(graph[neighbor], graph[endId]);
        openSet.add(neighbor);
      }
    }
  }

  return null; // no path
};

/**
 * Generate human-readable step-by-step instructions from a path.
 */
const generateInstructions = (path, graph) => {
  const instructions = [];
  for (let i = 0; i < path.length; i++) {
    const node = graph[path[i]];
    if (!node) continue;

    if (i === 0) {
      instructions.push(`Start at ${node.name}`);
      continue;
    }

    const prev = graph[path[i - 1]];
    const conn = prev?.connections.find((c) => c.id === path[i]);
    const dist = conn ? ` (~${conn.distance}m)` : '';

    if (node.type === 'elevator') {
      instructions.push(`Take the elevator${dist}`);
    } else if (node.type === 'stairs') {
      instructions.push(`Use the stairs${dist}`);
    } else if (node.type === 'exit' || node.type === 'entrance') {
      instructions.push(`Pass through ${node.name}${dist}`);
    } else {
      instructions.push(`Proceed to ${node.name}${dist}`);
    }

    if (i === path.length - 1) {
      instructions.push(`You have arrived at ${node.name}`);
    }
  }
  return instructions;
};

module.exports = { buildGraph, dijkstra, aStar, generateInstructions };
