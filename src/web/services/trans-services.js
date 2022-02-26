import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);
const usePrivateListingApi = () => useApi(LISTING_API_URL, true);

export const transServices = {
  getUserByPhone: p => usePrivateApi().get(`users/by-phone?${stringify(p)}`),
  transfer: p => usePrivateListingApi().post('cpanels/trans/transfer', p)
};
