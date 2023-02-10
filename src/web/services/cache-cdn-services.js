import { stringify } from 'query-string';
import { useApi } from './api';

//const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const LISTING_API_URL = 'https://localhost:44334/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const cacheCDNServices = {
  deleteCacheCDN: p => usePrivateApi().post('cache/cdn', p)
};
