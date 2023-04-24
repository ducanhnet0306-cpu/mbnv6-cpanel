import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const brandServices = {
  getBrandsByParentId: p => usePrivateApi().get(`brands/${p.id}/by-parent`),
  getModelsByParentId: p => usePrivateApi().get(`brands/${p.id}/by-parent`),
  cpanelGetBrandsByParentId: p =>
    usePrivateApi().get(
      `cpanel/brands/${p.id}/by-parent?is_enable=${p.is_enable}&offset=${p.offset}&limit=${p.limit}`
    ),
  enableBrand: p =>
    usePrivateApi().put(`cpanel/brands/${p.id}/enable`, {
      is_enable: p.is_enable
    }),
  deleteBrand: p => usePrivateApi().delete(`brands/${p.id}`),
  getBrandCategoriesParent: p => usePublicApi().get(`brands/categories`),
  getBrand: p => usePrivateApi().get(`brands/${p.id}`),
  getModel: GetModel,
  addBrand: p => usePrivateApi().post(`brands`, p),
  updateBrand: p => usePrivateApi().put(`brands/${p.id}`, p),
  getBrandById: p => usePrivateApi().get(`brands/${p.id}`),
  addBulkModel: p => usePrivateApi().post(`brands/models`, p),
  buildUrl: p => usePrivateApi().post(`brands/queue-build-brands`, p)
};

async function GetModel(p) {
  let { id } = p;
  let { response, success } = await brandServices.getBrand({ id });
  let child = response;
  ({ parent_id: id } = response);
  ({ response, success } = await brandServices.getBrand({ id }));
  return { response: [response, child], success };
}
