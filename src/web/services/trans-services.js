import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);
const usePrivateListingApi = () => useApi(LISTING_API_URL, true);
const usePrivateWalletApi = () => useApi(WALLET_API_URL, true);

export const transServices = {
  getUserByPhone: p => usePrivateApi().get(`users/by-phone?${stringify(p)}`),
  transfer: p => usePrivateListingApi().post('cpanel/trans/transfer', p),
  transferSite: p =>
    usePrivateListingApi().post('cpanel/trans/transfer-site', p),

  getTransaction: p => usePrivateWalletApi().get(`trans/${p.id}`),
  getTransactions: p => usePrivateWalletApi().get(`trans?${stringify(p)}`, p),
  getLatestTransaction: p =>
    usePrivateWalletApi().get(`trans/latest-trans?${stringify(p)}`)
};
