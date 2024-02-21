import { stringify } from 'query-string';
import { useApi } from './api';

const API_URL = process.env.MBNV6_API_URL + '/v1/loyalties/';

const usePrivateApi = () => useApi(API_URL, true);

export const loyaltyRedeemServices = {
  getLoyaltyRedeems: p => usePrivateApi().get(`redeems?${stringify(p)}`)
};
