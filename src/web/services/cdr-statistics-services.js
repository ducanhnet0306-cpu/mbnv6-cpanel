import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';

const usePrivateApi = () => useApi(TRACKING_API_URL, true);
export const cdrStatisticsServices = {
  getListCdrStatistics: p =>
    usePrivateApi().get(`cdrs/listing-statistics?${stringify(p)}`),
  getTotalStatistics: p =>
    usePrivateApi().get(`cdrs/total-statistics?${stringify(p)}`)
};
