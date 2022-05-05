import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApiWallet = () => useApi(WALLET_API_URL, true);

export const paygateServices = {
  getPaygates: () => usePrivateApi().get(`common/paygates`),
  getPaygatesStaffs: () => usePrivateApiWallet().get(`paygates/staff`)
};
