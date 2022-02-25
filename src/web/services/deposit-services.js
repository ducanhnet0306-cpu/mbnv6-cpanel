import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePublicApi = () => useApi(WALLET_API_URL, false);
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const depositServices = {
  cashDeposit: p => usePrivateApi().post('deposits/cash', p)
};
