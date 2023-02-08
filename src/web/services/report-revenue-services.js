import { useApi } from './api';

const REPORT_REVENUES_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const REPORT_REVENUES_DETAIL_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(REPORT_REVENUES_API_URL, true);
const usePrivateApi2 = () => useApi(REPORT_REVENUES_DETAIL_URL, true);

export const reportRevenuesServices = {
  getReportRevenues: p => usePrivateApi().post('report-revenues', p),
  getReportRevenueDetails: p =>
    usePrivateApi2().post('reports/report-revenues/detail', p)
};
