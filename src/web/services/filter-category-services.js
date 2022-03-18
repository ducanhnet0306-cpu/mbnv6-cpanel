import { useApi } from './api';
import { stringify } from 'query-string';

//const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
//const usePrivateApi = () => useApi(LISTING_API_URL, true);
//const usePublicApi = () => useApi(LISTING_API_URL, false);

const LISTING_API_URL = process.env.MBNV62_API_URL + '/v1/filters/';
const usePrivateApi2 = () => useApi(LISTING_API_URL, true);
const usePublicApi2 = () => useApi(LISTING_API_URL, false);

export const filterServices = {
  // getFilterConfigs: p => usePublicApi().get(`filters/config?${stringify(p)}`)
  getFilterCategories: () => usePublicApi2().get(`users`),
  deleteFilterCategory: p => usePublicApi2().delete(`users/${p.id}`),
  updateFilterCategory: p => usePublicApi2().put(`users/${p.id}`, p)
};
