import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const brandServices = {
  getBrandsByParentId: p => usePrivateApi().get(`brands/${p.id}/by-parent`),
  getModelsByParentId: p => usePrivateApi().get(`brands/${p.id}/by-parent`),
  getBrand: p => usePrivateApi().get(`brands/${p.id}`),
  getModel: GetModel
};

async function GetModel(p) {
  let { id } = p;
  let { response, success } = await brandServices.getBrand({ id });
  let child = response;
  ({ parent_id: id } = response);
  ({ response, success } = await brandServices.getBrand({ id }));
  return { response: [response, child], success };
}
