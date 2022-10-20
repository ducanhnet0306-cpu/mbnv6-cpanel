import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const cacheServices = {
  addCache: p => usePrivateApi().post(`syscaches`, p),
  deleteCache: p => usePrivateApi().delete(`syscaches/${p.id}`),
  editCache: p => usePrivateApi().put(`syscaches/${p.id}`, p),
  getCache: p => usePrivateApi().get(`syscaches/${p.id}/detail`),
  getCaches: p => usePrivateApi().get(`syscaches/listing?${stringify(p)}`),
  getTotalCaches: p => usePrivateApi().get(`syscaches/total?${stringify(p)}`)
};
