import api from './api';

export const ipdService = {
  getAll: (params) => api.get('/ipd', { params }),
  getById: (id) => api.get(`/ipd/${id}`),
  create: (data) => api.post('/ipd', data),
  updateStatus: (id, data) => api.patch(`/ipd/${id}/status`, data),
  addNote: (id, data) => api.post(`/ipd/${id}/notes`, data),
  discharge: (id, data) => api.post(`/ipd/${id}/discharge`, data),
  transferBed: (id, data) => api.post(`/ipd/${id}/transfer-bed`, data),
  addAttendingDoctor: (id, doctorId) => api.post(`/ipd/${id}/doctors`, { doctorId }),
};