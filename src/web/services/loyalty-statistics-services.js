import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/loyalties/';

const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const loyaltyStatisticsServices = {
  getLoyaltyStatistics: p =>
    usePrivateApi().get(`statistics/listing?${stringify(p)}`),
  getLoyaltyStatisticsTotal: p =>
    usePrivateApi().get(`statistics/total?${stringify(p)}`)
};
