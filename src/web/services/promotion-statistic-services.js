import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const promotionStatisticServices = {
  getPromotionStatistics: p =>
    usePrivateApi().get(`promotion-statistics/listing?${stringify(p)}`),
  getTotalPromotionStatistics: p =>
    usePrivateApi().get(`promotion-statistics/total?${stringify(p)}`)
};
