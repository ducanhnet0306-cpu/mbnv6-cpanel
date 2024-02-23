import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/loyalties/';

const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const loyaltyReviewServices = {
  getLoyaltyReviews: p =>
    usePrivateApi().get(`reviews/listing?${stringify(p)}`),
  getLoyaltyReviewsTotal: p =>
    usePrivateApi().get(`reviews/total?${stringify(p)}`)
};
