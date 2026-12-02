import api from './api';

export const fractureScanService = {
  getAll: () => api.get('/fracture-scans'),
  getById: (id) => api.get(`/fracture-scans/${id}`),
  analyze: (data) => api.post('/fracture-scans/analyze', data),
  send: (id, data) => api.post(`/fracture-scans/${id}/send`, data),
};
