import api from '../../services/api';

/**
 * Application service for citizen-facing operations.
 * Shared across modules that need to interact with application endpoints.
 */
const applicationService = {
  async createApplication(data) {
    const res = await api.post('/applications', data);
    return res.data;
  },

  async getMyApplications({ page = 1, limit = 10 } = {}) {
    const res = await api.get('/applications', { params: { page, limit } });
    return res.data;
  },

  async getApplication(id) {
    const res = await api.get(`/applications/${id}`);
    return res.data;
  },

  async updateApplication(id, data) {
    const res = await api.put(`/applications/${id}`, data);
    return res.data;
  },

  async uploadDocument(applicationId, docType, file) {
    const formData = new FormData();
    formData.append('docType', docType);
    formData.append('file', file);
    const res = await api.post(`/applications/${applicationId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async getDocuments(applicationId) {
    const res = await api.get(`/applications/${applicationId}/documents`);
    return res.data;
  },

  async triggerVerification(applicationId) {
    const res = await api.post(`/applications/${applicationId}/verify`);
    return res.data;
  },

  async getVerification(applicationId) {
    const res = await api.get(`/applications/${applicationId}/verification`);
    return res.data;
  },
};

export default applicationService;
