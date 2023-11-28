import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const userBusinessServices = {
  getListingUserBusiness: p =>
    usePrivateApi().get(`user-business/listing?${stringify(p)}`),
  getTotalUserBusiness: p =>
    usePrivateApi().get(`user-business/total?${stringify(p)}`),
  updateStatusApproved: p =>
    usePrivateApi().put(`user-business/${p.id}/approved`, p),
  getInvalidMessage: p =>
    usePrivateApi().get(`user-business/invalid-msg?${stringify(p)}`),
  deleteUserBusiness: p =>
    usePrivateApi().delete(`user-business/${p.id}/delete?${stringify(p)}`),
  getDetailUserBusiness: p =>
    usePrivateApi().get(`user-business/${p.id}/detail`),
  reApprove: p => usePrivateApi().put(`user-business/${p.id}/reapprove`, p)
};
