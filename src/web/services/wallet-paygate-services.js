import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const walletPaygateServices = {
  getAllPaygates: () => usePrivateApi().get(`paygates/all`),
  getPaygatesStaffs: () => usePrivateApiWallet().get(`paygates/staff`),
  calculateTotalDebt: () => usePrivateApi().get(`paygates/debt`)
};
