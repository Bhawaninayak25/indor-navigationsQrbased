import api from './api.js';

export const getFloors   = (buildingId) => api.get('/floors', { params: buildingId ? { buildingId } : {} });
export const getFloor    = (id)         => api.get(`/floors/${id}`);
export const createFloor = (data)       => api.post('/floors', data);
export const updateFloor = (id, data)   => api.put(`/floors/${id}`, data);
export const deleteFloor = (id)         => api.delete(`/floors/${id}`);
