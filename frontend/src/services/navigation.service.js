import api from './api.js';

export const findRoute = (start, destination, algorithm = 'dijkstra') =>
  api.post('/navigation/find-route', { start, destination, algorithm });
