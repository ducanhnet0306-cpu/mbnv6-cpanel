import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';
const usePublicApi = () => useApi(TRACKING_API_URL, false);
const usePrivateApi = () => useApi(TRACKING_API_URL, true);

export const moitStatsService = {
  getMoitStats: p => usePrivateApi().get(`moit-stats/listing?${stringify(p)}`),
  getMoitStatsDetail: p => usePrivateApi().get(`moit-stats/${p.id}/detail`),
  getTotalMoitStats: p => {
    console.log(p);
    return usePrivateApi().get(`moit-stats/total?${stringify(p)}`);
  },
  createMoitStats: p => usePrivateApi().post('moit-stats', p),
  updateMoitStats: p => usePrivateApi().put(`moit-stats/${p.id}`, p),
  deleteMoitStats: p => usePrivateApi().delete(`moit-stats/${p.id}`)
};
