import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);
const usePublicApi = () => useApi(WALLET_API_URL, false);

export const walletServices = {
  refund: p => usePrivateApi().post(`trans/refund`, p),
  getTrantypesValid: p =>
    usePublicApi().get(
      `trans/tran-types/valid?tran_code=${p.tran_code}&tran_type_id=${p.tran_type_id}`
    ),
  getBalance: p =>
    usePrivateApi().get(`cpanel/accounts/balance?${stringify(p)}`),
  transferSite: p => usePrivateApi().post('trans/transfer-site', p),
  asyncAccount: p => usePrivateApi().post('cpanel/accounts/refresh-balance', p)
};
