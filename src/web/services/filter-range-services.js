import { useApi } from 'services';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, true);
export const filterRangeServices = {
  getFilterRangesByFilterId: p =>
    usePrivateApi().get(`filter-ranges/${p.id}/by-filter-id`),
  getFilterRangeById: p => usePrivateApi().get(`filter-ranges/${p.id}/detail`),
  createFilerRange: p => usePrivateApi().post(`filter-ranges`, p),
  updateFilterRange: p => usePrivateApi().put(`filter-ranges/${p.id}`, p),
  deleteFilterRange: p => usePrivateApi().delete(`filter-ranges/${p.id}`)
};
