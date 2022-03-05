import { useApi } from './api';
import { stringify } from 'query-string';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const postingFlowServices = {
  getPostingFlows: p => usePrivateApi().get(`postingflows?${stringify(p)}`),
  getPostingFlow: p => usePrivateApi().get(`postingflows/${p.id}`),
  deletePostingFlow: p => usePrivateApi().delete(`postingflows/${p.id}`),
  addPostingFlow: p => usePrivateApi().post('postingflows', p),
  updatePostingFlow: p => usePrivateApi().put(`postingflows/${p.id}`, p)
};
