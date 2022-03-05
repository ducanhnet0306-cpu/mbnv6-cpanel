import { useApi } from './api';
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const categoryServices = {
  getCategoriesByFlowId: params =>
    usePrivateApi().get(`categories/by-flow?flow_id=${params.flow_id}`),
  updateCategoryFlowById: params =>
    usePrivateApi().put(`categories/${params.id}/flow`, params)
};
