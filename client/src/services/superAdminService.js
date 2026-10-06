import api from './api/axios';

export const superAdminService = {
  // Center Management
  getCenters: async () => {
    const response = await api.get('/super-admin/centers');
    return response.data;
  },
  createCenter: async (data) => {
    const response = await api.post('/super-admin/centers', data);
    return response.data;
  },
  updateCenter: async (id, data) => {
    const response = await api.put(`/super-admin/centers/${id}`, data);
    return response.data;
  },
  toggleCenterStatus: async (id, isActive) => {
    const response = await api.patch(`/super-admin/centers/${id}/status`, { isActive });
    return response.data;
  },

  // User & Role Management
  getUsers: async (page = 1, limit = 20, search = '') => {
    const response = await api.get('/super-admin/users', { params: { page, limit, search } });
    return response.data;
  },
  createUser: async (userData) => {
    const response = await api.post('/super-admin/users', userData);
    return response.data;
  },
  updateUser: async (id, userData) => {
    const response = await api.put(`/super-admin/users/${id}`, userData);
    return response.data;
  },
  toggleUserStatus: async (id, isActive) => {
    const response = await api.patch(`/super-admin/users/${id}/status`, { isActive });
    return response.data;
  },

  // Global Taxonomy (Organizations)
  getGlobalOrgs: async () => {
    const response = await api.get('/super-admin/global-organizations');
    return response.data;
  },
  createGlobalOrg: async (data) => {
    const response = await api.post('/super-admin/global-organizations', data);
    return response.data;
  },
  updateGlobalOrg: async (id, data) => {
    const response = await api.put(`/super-admin/global-organizations/${id}`, data);
    return response.data;
  },
  deleteGlobalOrg: async (id) => {
    const response = await api.delete(`/super-admin/global-organizations/${id}`);
    return response.data;
  },

  // Global Taxonomy (Services)
  getGlobalServices: async () => {
    const response = await api.get('/super-admin/global-services');
    return response.data;
  },
  createGlobalService: async (data) => {
    const response = await api.post('/super-admin/global-services', data);
    return response.data;
  },
  updateGlobalService: async (id, data) => {
    const response = await api.put(`/super-admin/global-services/${id}`, data);
    return response.data;
  },
  deleteGlobalService: async (id) => {
    const response = await api.delete(`/super-admin/global-services/${id}`);
    return response.data;
  },

  // System Audit Logs
  getAuditLogs: async (page = 1, limit = 20) => {
    const response = await api.get('/super-admin/audit-logs', { params: { page, limit } });
    return response.data;
  },
};