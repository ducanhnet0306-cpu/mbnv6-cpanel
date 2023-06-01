import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const leadStatisticsServices = {
  getLeadStatistics: p =>
    usePrivateApi().get(`statistics/lead-status/listing?${stringify(p)}`),
  getTotalLeadStatistics: p =>
    usePrivateApi().get(`statistics/lead-status/total?${stringify(p)}`)
};
