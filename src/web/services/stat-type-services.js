import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';
const usePrivateApi = () => useApi(TRACKING_API_URL, true);

export const statTypeServices = {
  addStatType: p => usePrivateApi().post(`stat-types`, p),
  deleteStatType: p => usePrivateApi().delete(`stat-types/${p.id}`),
  editStatType: p => usePrivateApi().put(`stat-types/${p.id}`, p),
  getStatType: p => usePrivateApi().get(`stat-types/${p.id}/detail`),
  getStatTypes: p => usePrivateApi().get(`stat-types/listing?${stringify(p)}`)
};
