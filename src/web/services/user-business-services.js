import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL =
  process.env.MBNV6_API_URL + '/identity/v1/users/business-setting/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const userBusinessServices = {
  getListingUserBusiness: p => usePrivateApi().get(`listing?${stringify(p)}`),
  getTotalUserBusiness: p => usePrivateApi().get(`total?${stringify(p)}`),
  updateStatusApproved: p => usePrivateApi().put(`${p.id}/approved`, p),
  getInvalidMessage: p => usePrivateApi().get(`invalid-msg?${stringify(p)}`),
  getDetailUserBusiness: p => usePrivateApi().get(`${p.id}/detail`),
  reApprove: p => usePrivateApi().put(`${p.id}/reapproved`, p)
};
