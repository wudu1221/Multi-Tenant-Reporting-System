import api from './api/axios'; // Axios instance with JWT interceptor

export const managerService = {
  getDashboard: async (params) => {
    const response = await api.get('/manager/dashboard', { params });
    return response.data;
  },

  getOrganizationPerformance: async (params) => {
    const response = await api.get('/manager/organization-performance', { params });
    return response.data;
  },
  getServicePerformance: async (params) => {
    const response = await api.get('/manager/organization-performance', { params });
    return response.data;
  },
  getStaffPerformance: async (params) => {
    const response = await api.get('/manager/staff-performance', { params });
    return response.data;
  },

  // Export File Triggers
  exportExcel: async (params) => {
    const response = await api.get('/export/manager/excel', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  exportPdf: async (params) => {
    const response = await api.get('/export/manager/pdf', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};