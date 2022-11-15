import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';
const usePublicApi = () => useApi(TRACKING_API_URL, false);

export const reportService = {
  getReports: p => usePublicApi().get(`moit-stats/listing?${stringify(p)}`),
  getReport: p => usePublicApi().get(`moit-stats/${p.id}/detail`),
  getTotalReports: p => usePublicApi().get(`moit-stats/total?${stringify(p)}`),
  createReport: p => usePublicApi().post('moit-stats', p),
  updateReport: p => usePublicApi().put(`moit-stats/${p.id}`, p),
  deleteReport: p => usePublicApi().delete(`moit-stats/${p.id}`)
};
