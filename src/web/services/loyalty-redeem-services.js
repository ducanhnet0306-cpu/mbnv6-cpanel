import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/loyalties/';

const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const loyaltyRedeemServices = {
  getLoyaltyRedeems: p =>
    usePrivateApi().get(`redeems/listing?${stringify(p)}`),
  getLoyaltyRedeemsTotal: p =>
    usePrivateApi().get(`redeems/total?${stringify(p)}`)
};
