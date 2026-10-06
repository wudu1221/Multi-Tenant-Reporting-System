import api from './api/axios'; // Adjust path to your axios instance

export const superManagerService = {
  // Get All-Center Global Summary
  getGlobalSummary: async (params) => {
    const response = await api.get('/super-manager/dashboard', { params });
    return response.data;
  },

  // Cross-Center Comparison (Ranks all centers)
  compareCenters: async (params) => {
    const response = await api.get('/super-manager/center-comparison', { params });
    return response.data;
  },

  // Global Organization Comparison across Centers
  compareGlobalOrganizations: async (params) => {
    const response = await api.get('/super-manager/organization-comparison', { params });
    return response.data;
  },

  // Export Excel for All-Centers / Super Manager
  exportExcel: async (params) => {
    const response = await api.get('/export/super-manager/excel', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  // Export PDF for All-Centers / Super Manager
  exportPdf: async (params) => {
    const response = await api.get('/export/super-manager/pdf', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};