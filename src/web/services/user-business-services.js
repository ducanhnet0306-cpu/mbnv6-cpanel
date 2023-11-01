import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';

const usePrivateApi = () => useApi(TRACKING_API_URL, true);

export const userBusinessServices = {
  getListingUserBusiness: p =>
    usePrivateApi().get(`user-business/listing?${stringify(p)}`),
  getTotalUserBusiness: p =>
    usePrivateApi().get(`user-business/total?${stringify(p)}`),
  updateStatusApproved: p =>
    usePrivateApi().put(`${p.id}/approved?${stringify(p)}`)
};
