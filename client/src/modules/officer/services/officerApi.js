import api from '../../services/api';

const officerApi = {
  /**
   * Fetch all applications for officer review with optional filters
   * GET /api/v1/officer/applications?status=...&riskLevel=...&page=...&limit=...
   */
  async getApplications({ status, riskLevel, page = 1, limit = 10, search } = {}) {
    const params = { page, limit };
    if (status) params.status = status;
    if (riskLevel) params.riskLevel = riskLevel;
    if (search) params.search = search;
    const res = await api.get('/officer/applications', { params });
    return res.data;
  },

  /**
   * Get detailed review package for a single application
   * GET /api/v1/officer/applications/:id
   */
  async getApplicationDetail(id) {
    const res = await api.get(`/officer/applications/${id}`);
    return res.data;
  },

  /**
   * Submit officer decision (approve/reject)
   * POST /api/v1/officer/applications/:id/decision
   */
  async submitDecision(id, { decision, remarks }) {
    const res = await api.post(`/officer/applications/${id}/decision`, {
      decision,
      remarks,
    });
    return res.data;
  },

  /**
   * Get verification results for an application
   * GET /api/v1/applications/:id/verification
   */
  async getVerification(id) {
    const res = await api.get(`/applications/${id}/verification`);
    return res.data;
  },

  /**
   * Get documents for an application
   * GET /api/v1/applications/:id/documents
   */
  async getDocuments(id) {
    const res = await api.get(`/applications/${id}/documents`);
    return res.data;
  },

  /**
   * Get officer dashboard statistics
   * GET /api/v1/officer/dashboard (or derived from applications list)
   */
  async getDashboardStats() {
    try {
      const res = await api.get('/officer/dashboard');
      return res.data;
    } catch {
      // Fallback: derive stats from applications list
      const allApps = await api.get('/officer/applications', { params: { limit: 1000 } });
      const apps = allApps.data?.data?.applications || allApps.data?.data || [];
      return {
        success: true,
        data: {
          total: apps.length,
          pendingReview: apps.filter(a => a.status === 'PENDING_OFFICER_REVIEW').length,
          approved: apps.filter(a => a.status === 'OFFICER_APPROVED').length,
          rejected: apps.filter(a => a.status === 'OFFICER_REJECTED').length,
          highRisk: apps.filter(a => (a.verification?.riskScore || a.riskScore || 0) >= 0.7).length,
          mediumRisk: apps.filter(a => {
            const r = a.verification?.riskScore || a.riskScore || 0;
            return r >= 0.3 && r < 0.7;
          }).length,
          lowRisk: apps.filter(a => (a.verification?.riskScore || a.riskScore || 0) < 0.3).length,
        },
      };
    }
  },
};

export default officerApi;
