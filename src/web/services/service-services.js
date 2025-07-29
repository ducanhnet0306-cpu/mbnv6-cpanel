import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const serviceServices = {
  getServices: p => usePrivateApi().get(`services?${stringify(p)}&v=20250729`),
  getAllServices: () => usePrivateApi().get(`services`)
};
