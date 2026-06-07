import api from './api.js';

export const generateQR = (locationId) => api.post(`/qr/generate/${locationId}`);
export const getQR      = (locationId) => api.get(`/qr/${locationId}`);
export const scanQR     = (qrData)     => api.post('/qr/scan', { qrData });
