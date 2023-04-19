import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';
const usePrivateApi = () => useApi(TRACKING_API_URL, true);

export const statStaffsService = {
  getStatStaffs: p =>
    usePrivateApi().get(`stat-staffs/listing?${stringify(p)}`),
  getStatisticStatStaffs: p =>
    usePrivateApi().get(`stat-staffs/statistics/listing?${stringify(p)}`),
  getTotalStatisticStatStaffs: p =>
    usePrivateApi().get(`stat-staffs/statistics/total?${stringify(p)}`)
};
