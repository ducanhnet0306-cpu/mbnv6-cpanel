import { useApi } from './api';
import { stringify } from 'query-string';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePrivateWalletApi = () => useApi(WALLET_API_URL, true);

export const paygateServices = {
  getPaygates: () => usePrivateApi().get(`common/paygates`),

  addWalletPaygate: p => usePrivateWalletApi().post('paygates', p),
  deleteWalletPaygate: p => usePrivateWalletApi().delete(`paygates/${p.id}`),
  editWalletPaygate: p => usePrivateWalletApi().put(`paygates/${p.id}`, p),
  getWalletPaygates: p => usePrivateWalletApi().get(`paygates?${stringify(p)}`),
  getWalletPaygate: p => usePrivateWalletApi().get(`paygates/${p.id}/edit`),
  getWalletStaff: () => usePrivateWalletApi().get('paygates/staff'),
  setDisplayWalletPaygate: p =>
    usePrivateWalletApi().put(`paygates/${p.id}/status`, p)
};
