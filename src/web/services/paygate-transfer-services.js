import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
// const usePublicApi = () => useApi(LISTING_API_URL, false);
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const paygateTransferServices = {
  getPaygateTransferSends: p =>
    usePrivateApi().get(`paygate-transfers/send?${stringify(p)}`),
  rejectSend: p => usePrivateApi().put(`paygate-transfers/${p.id}/reject`, p),
  getPaygateTransfers: p =>
    usePrivateApi().get(`paygate-transfers/receive?${stringify(p)}`),
  updateReceive: p =>
    usePrivateApi().put(`paygate-transfers/${p.id}/receive`, p),
  updateReject: p => usePrivateApi().put(`paygate-transfers/${p.id}/reject`, p),
  addPaygateTranfer: p => usePrivateApi().post(`paygate-transfers`, p),
  receiveInfo: () => usePrivateApi().get(`paygate-transfers/receive-info`)
};
