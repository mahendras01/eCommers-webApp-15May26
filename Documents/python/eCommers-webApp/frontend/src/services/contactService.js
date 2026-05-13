import api from './api.js';

export const submitContactQuery = (payload) => api.post('/contact', payload);

export const getContactQueries = (status) => api.get('/admin/contact-queries', {
  params: status ? { status } : {},
});

export const updateContactQueryStatus = (queryId, status) =>
  api.put(`/admin/contact-queries/${queryId}/status`, { status });

export const deleteContactQuery = (queryId) => api.delete(`/admin/contact-queries/${queryId}`);
