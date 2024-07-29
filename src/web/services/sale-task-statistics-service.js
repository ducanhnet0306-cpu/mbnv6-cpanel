import { stringify } from 'query-string';

const { useApi } = require('./api');

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const saleTaskStatisticsService = {
  getSaleTaskStatistics: p =>
    usePrivateApi().get(`statistics/sale-job/listing?${stringify(p)}`)
};
