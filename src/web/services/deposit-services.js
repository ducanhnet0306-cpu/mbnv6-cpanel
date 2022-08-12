import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
// const WALLET_API_URL = 'https://localhost:44331/v1/';
const usePublicApi = () => useApi(WALLET_API_URL, false);
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const depositServices = {
  cashDeposit: p => usePrivateApi().post('deposits/cash', p),
  bankDeposit: p => usePrivateApi().post('deposits/bank', p),
  walletDeposit: p => usePrivateApi().post('deposits/wallet', p),
  getPaygates: p => usePrivateApi().get(`paygates/by-source/${p.source_id}`)
};
