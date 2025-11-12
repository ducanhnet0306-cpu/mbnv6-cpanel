import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const serviceServices = {
  getServices: p => usePrivateApi().get(`services?${stringify(p)}&v=20250729`),
  getAllServices: () => usePrivateApi().get(`services`),
  getServicesBySite: p =>
    usePrivateApi().get(`services/by-site?${stringify(p)}`)
};
