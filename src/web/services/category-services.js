import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const categoryServices = {
  getCategoriesByFlowId: params =>
    usePrivateApi().get(`categories/by-flow?flow_id=${params.flow_id}`),
  updateCategoryFlowById: params =>
    usePrivateApi().put(`categories/${params.id}/flow`, params),

  addCategory: p => usePrivateApi().post(`categories`, p),
  editCategory: p => usePrivateApi().put(`categories/${p.id}`, p),
  deleteCategory: p => usePrivateApi().delete(`categories/${p.id}`),
  getCategories: p => usePublicApi().get(`cpanel/categories?${stringify(p)}`),
  getCategoriesByParentId: p =>
    usePublicApi().get(`cpanel/categories/${p.id}/by-parent?${stringify(p)}`),
  getCategory: p => usePublicApi().get(`categories/${p.id}`),
  getCategoryConfig: () => usePublicApi().get(`categories/config`)
};
