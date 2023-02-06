import { stringify } from 'query-string';
import { useApi } from './api';

const REPORT_REVENUES_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(REPORT_REVENUES_API_URL, true);

export const reportRevenuesServices = {
  getReportRevenues: p => usePrivateApi().post('report-revenues', p),
  getReportRevenueDetails: p =>
    usePrivateApi().post('report-revenues/detail', p)
};
