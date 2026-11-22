import axiosClient from '../../services/axiosClient';

const dashboardApi = {
  getSummary: async (params) => (await axiosClient.get('/dashboard/summary', { params })).data,
  getExpiringAgreements: async (params) => (await axiosClient.get('/dashboard/expiring-agreements', { params })).data,
  getPartnersByCountry: async () => (await axiosClient.get('/dashboard/partners-by-country')).data,
  getPartnersByYear: async () => (await axiosClient.get('/dashboard/partners-by-year')).data,
};

export default dashboardApi;
