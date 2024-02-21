import { stringify } from 'query-string';
import { useApi } from './api';

const API_URL = process.env.MBNV6_API_URL + '/v1/loyalties/';

const usePrivateApi = () => useApi(API_URL, true);

export const loyaltyReviewServices = {
  getLoyaltyReviews: p => usePrivateApi().get(`reviews?${stringify(p)}`)
};
