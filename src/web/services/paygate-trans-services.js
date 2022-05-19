import { stringify } from 'query-string';
import { useApi } from './api';
const LISTING_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const paygateTransServices = {
  getPaygateTrans: params =>
    usePrivateApi().get(`paygatetrans?${stringify(params)}`),
  getPaygateTran: params => usePrivateApi().get(`paygatetrans/${params.id}`),
  updatePaygateTran: params =>
    usePrivateApi().put(`paygatetrans/${params.id}/paid`, params),
  checkPaygateTranStatus: params =>
    usePrivateApi().post(`paygatetrans/${params.id}/check-status`),
  refundPaygateTrans: p => usePrivateApi().put(`paygatetrans/${p.id}/refund`)
};
