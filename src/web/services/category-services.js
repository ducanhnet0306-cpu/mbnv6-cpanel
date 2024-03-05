import { stringify } from 'query-string';
import { useApi } from './api';

const CMS_API_URL = process.env.MBNV6_API_URL + '/cms/v1/';
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);
const usePrivateCmsApi = () => useApi(CMS_API_URL, true);
const usePublicCmsApi = () => useApi(CMS_API_URL, false);

export const categoryServices = {
  getCategoriesByFlowId: params =>
    usePrivateApi().get(`categories/by-flow?flow_id=${params.flow_id}`),
  updateCategoryFlowById: params =>
    usePrivateApi().put(`categories/${params.id}/flow`, params),

  addCategory: p => usePrivateApi().post(`categories`, p),
  editCategory: p => usePrivateApi().put(`categories/${p.id}`, p),
  deleteCategory: p => usePrivateApi().delete(`categories/${p.id}`),
  getCategories: p => usePrivateApi().get(`cpanel/categories?${stringify(p)}`),
  getCategoriesByParentId: p =>
    usePrivateApi().get(
      `cpanel/categories/${p.id}/by-parent?status=${p.status}&offset=${p.offset}`
    ),
  getCategory: p => usePrivateApi().get(`cpanel/categories/${p.id}`),
  getCategoryConfig: () =>
    usePrivateApi().post(`cpanel/categories/cpanel/config`),

  addCategoryCms: p => usePrivateCmsApi().post(`categories`, p),
  editCategoryCms: p => usePrivateCmsApi().put(`categories/${p.id}`, p),
  deleteCategoryCms: p => usePrivateCmsApi().delete(`categories/${p.id}`),
  getCategoryCms: p => usePrivateCmsApi().get(`categories/${p.id}`),
  getCategoriesCmsByParentId: p =>
    usePrivateCmsApi().get(
      `categories/${p.id}/by-parent?site_id=${p.site_id}&status=${p.status}&offset=${p.offset}`
    ),
  getCategoryCmsConfig: () => usePublicCmsApi().get(`categories/config`),
  setDisplayCategoryCms: p =>
    usePrivateCmsApi().put(`categories/${p.id}/enabled`, p),

  getCategoryBrands: () => usePrivateApi().get(`categories/brands`),
  deleteCategoryBrand: p => usePrivateApi().delete(`categories/${p.id}/brands`),
  addCategoryBrand: p => usePrivateApi().post(`categories/brands`, p),
  loadCategoryBrands: () => usePrivateApi().post(`cache/category_brands`)
};
