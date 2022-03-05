import { useApi } from './api';
import { stringify } from 'query-string';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const postingFieldServices = {
  getPostingfields: p => usePrivateApi().get(`postingfields?${stringify(p)}`),
  deletePostingfield: p => usePrivateApi().delete(`postingfields/${p.id}`, p),
  getPostingfieldById: p => usePrivateApi().get(`postingfields/${p.id}`),
  editPostingfieldById: p => usePrivateApi().put(`postingfields/${p.id}`, p),
  addPostingfield: p => usePrivateApi().post(`postingfields`, p)
};
