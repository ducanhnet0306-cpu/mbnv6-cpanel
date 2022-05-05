import { useApi } from './api';
import { stringify } from 'query-string';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const paygateTransfersServices = {
  getPaygateTransfers: p =>
    usePrivateApi().get(`paygate-transfers/receive?${stringify(p)}`),
  updateReceive: p =>
    usePrivateApi().put(`paygate-transfers/${p.id}/receive`, p),
  updateReject: p => usePrivateApi().put(`paygate-transfers/${p.id}/reject`, p)
};
