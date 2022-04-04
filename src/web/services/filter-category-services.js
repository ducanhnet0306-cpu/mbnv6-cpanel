import { useApi } from './api';
import { stringify } from 'query-string';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const filterServices = {
  getFilterCategories: p =>
    usePrivateApi().get(`filtercategories?${stringify(p)}`),
  deleteFilterCategory: p => usePrivateApi().delete(`filtercategories/${p.id}`),
  updateFilterCategory: p => usePrivateApi().put(`filtercategories/${p.id}`, p),
  createFilterCategory: p => usePrivateApi().post(`filtercategories`, p)
};
