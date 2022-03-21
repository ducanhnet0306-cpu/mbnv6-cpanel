import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';

const usePrivateApi = () => useApi(LISTING_API_URL, true);
export const postingFlowFieldServices = {
  getPostingFlow: p => usePrivateApi().get('postingflows/' + p.id),
  getPostingGroup: () => usePrivateApi().get('postings/groups'),
  getPostingFlowFields: p =>
    usePrivateApi().get('postingflowfields?' + stringify(p)),
  deletePostingFlowField: p =>
    usePrivateApi().delete('/postingflowfields/' + p.id),
  addPostingFlowField: p => usePrivateApi().post('/postingflowfields', p),
  getPostingFlowField: p => usePrivateApi().get('/postingflowfields/' + p.id),
  putPostingFlowField: p => usePrivateApi().put('/postingflowfields/' + p.id, p)
};
