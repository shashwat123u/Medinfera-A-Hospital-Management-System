import api from './api';

export const bedService = {
  getAll: (params) => api.get('/beds', { params }),
  getById: (id) => api.get(`/beds/${id}`),
  create: (data) => api.post('/beds', data),
  getWardById: (id) => api.get(`/beds/wards/${id}`),
  createWard: (data) => api.post('/beds/wards', data),
  updateWard: (id, data) => api.patch(`/beds/wards/${id}`, data),
  getWards: () => api.get('/beds/wards'),
  updateStatus: (id, status) => api.patch(`/beds/${id}/status`, { status }),
  getStats: () => api.get('/beds/stats'),
};