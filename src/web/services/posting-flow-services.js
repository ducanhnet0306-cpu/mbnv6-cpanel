import { useApi } from './api';
import { stringify } from 'query-string';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const postingFlowServices = {
  getPostingFlows: p => usePrivateApi().get(`postingflows?${stringify(p)}`),
  deletePostingFlow: p => usePrivateApi().delete(`postingflows/${p.id}`)
};
