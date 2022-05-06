import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateWalletApi = () => useApi(WALLET_API_URL, true);

export const sourceServices = {
  getAllSources: () => usePrivateWalletApi().get('sources/all')
};
