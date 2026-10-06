import api from './api/axios';

export const centerAdminService = {
  // ==========================================
  // CENTER USERS
  // ==========================================
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },
  updateUser: async (id, userData) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  },
  toggleUserStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/users/${id}/status`, { isActive });
    return response.data;
  },

  // ==========================================
  // LOCAL ORGANIZATIONS
  // ==========================================
  getOrganizations: async () => {
    const response = await api.get('/admin/organizations');
    return response.data;
  },
  createOrganization: async (data) => {
    const response = await api.post('/admin/organizations', data);
    return response.data;
  },
  updateOrganization: async (id, data) => {
    const response = await api.put(`/admin/organizations/${id}`, data);
    return response.data;
  },
  toggleOrganizationStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/organizations/${id}/status`, { isActive });
    return response.data;
  },
  toggleFinancialReporting: async (organizationId, moneyReportingEnabled) => {
    const response = await api.patch(`/admin/organizations/${organizationId}/financials`, {
      moneyReportingEnabled,
    });
    return response.data;
  },
  deleteOrganization: async (id) => {
    const response = await api.delete(`/admin/organizations/${id}`);
    return response.data;
  },

  // ==========================================
  // LOCAL SERVICES
  // ==========================================
  getServices: async () => {
    const response = await api.get('/admin/services');
    return response.data;
  },
  createService: async (data) => {
    const response = await api.post('/admin/services', data);
    return response.data;
  },
  updateService: async (id, data) => {
    const response = await api.put(`/admin/services/${id}`, data);
    return response.data;
  },
  toggleServiceStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/services/${id}/status`, { isActive });
    return response.data;
  },
  toggleServiceFinancialReporting: async (serviceId, moneyReportingEnabled) => {
    const response = await api.patch(`/admin/services/${serviceId}/financials`, {
      moneyReportingEnabled,
    });
    return response.data;
  },
  deleteService: async (id) => {
    const response = await api.delete(`/admin/services/${id}`);
    return response.data;
  },
};