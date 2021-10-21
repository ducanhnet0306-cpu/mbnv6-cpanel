import { stringify } from 'query-string'
import { api } from './api';
import * as userServices from './userServices';

const API_ROOT = process.env.API_ROOT;
async function callApi(url, p, method) {
  url = API_ROOT + url;
  return await api.call(url, p, method);
}

export const getCategoryById = id => callApi(`v1/categories/${id}`, null, 'GET');
export const getCategoryMajors = () => get('v1/categories/by-parent');

export default {
  common: {
    suggest: p => callApi(`api/common/suggest?${stringify(p)}`),
    uploadImage: p => api.upload(p)
  },
  user: { ...userServices }
}
