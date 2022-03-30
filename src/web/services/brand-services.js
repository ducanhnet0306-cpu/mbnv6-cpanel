import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const brandServices = {
  getBrandsByParentId: p => usePrivateApi().get(`brands/${p.id}/by-parent`),
  getModelsByParentId: p => usePrivateApi().get(`brands/${p.id}/by-parent`)
};
