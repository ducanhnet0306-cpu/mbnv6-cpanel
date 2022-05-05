import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const paygateTransferServices = {
  addPaygateTranfer: p => usePrivateApi().post(`paygate-transfers`, p),
  receiveInfo: () => usePrivateApi().get(`paygate-transfers/receive-info`)
};
