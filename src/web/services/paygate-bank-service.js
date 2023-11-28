import { useApi } from './api';
import { stringify } from 'query-string';
const LISTING_API_URL =
  process.env.MBNV6_API_URL + '/wallet/v1/cpanel/paygate-banks/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
export const paygateBankService = {
  filterPaygateBank: p => usePrivateApi().get(`listing?${stringify(p)}`),
  getTotalPayBank: p => usePrivateApi().get(`total?${stringify(p)}`),
  editPaygateBank: p => usePrivateApi().put(`${p.id}/update`, p),
  getDetail: p => usePrivateApi().get(`${p.id}/detail`),
  deletePaygateBank: p => usePrivateApi().delete(`${p.id}/delete`),
  updateApproved: p => usePrivateApi().put(`${p.id}/approve`)
};
