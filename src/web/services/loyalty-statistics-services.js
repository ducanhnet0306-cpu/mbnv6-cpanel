import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL =
  process.env.IDENTITY_API_URL + '/v1/statistics/loyalty/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const loyaltyStatisticsServices = {
  getLoyaltyStatistics: p => usePrivateApi().get(`listing?${stringify(p)}`),
  getLoyaltyStatisticsTotal: p => usePrivateApi().get(`total?${stringify(p)}`)
};
