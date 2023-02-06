import { stringify } from 'query-string';
import { useApi } from './api';

const REPORT_REVENUES_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(REPORT_REVENUES_API_URL, true);
const localAPI = () => useApi('https://localhost:44339/v1/', true);

export const reportRevenuesServices = {
  getReportRevenues: p => localAPI().post('report-revenues', p),
  getReportRevenueDetails: p => localAPI().post('report-revenues/detail', p)
};
