import api from './api';

export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  getSlots: (doctorId, date) => api.get(`/appointments/slots/${doctorId}`, { params: { date } }),
  getNoShowRisk: (id) => api.get(`/appointments/${id}/no-show-risk`),
  updateStatus: (id, data) => api.patch(`/appointments/${id}/status`, typeof data === 'string' ? { status: data } : data),
  reschedule: (id, data) => api.post(`/appointments/${id}/reschedule`, data),
};