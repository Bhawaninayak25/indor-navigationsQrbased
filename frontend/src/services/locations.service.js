import api from './api.js';

export const getLocations    = (params)      => api.get('/locations', { params });
export const getLocation     = (id)          => api.get(`/locations/${id}`);
export const createLocation  = (data)        => api.post('/locations', data);
export const updateLocation  = (id, data)    => api.put(`/locations/${id}`, data);
export const deleteLocation  = (id)          => api.delete(`/locations/${id}`);
export const connectLocation = (id, data)    => api.post(`/locations/${id}/connect`, data);
