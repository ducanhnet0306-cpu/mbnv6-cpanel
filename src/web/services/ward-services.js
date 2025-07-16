import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);
const usePublicApi2 = () => useApi(LISTING_API_URL, true);

export const wardServices = {
  addWard: p => usePrivateApi().post(`wards`, p),
  deleteWard: p => usePrivateApi().delete(`wards/${p.id}`),
  editWard: p => usePrivateApi().put(`wards/${p.id}`, p),
  getWardsByDistrictId: p =>
    usePublicApi().get(`wards/${p.districtId}/by-parent`),
  getWard: p => usePublicApi().get(`wards/${p.id}`),

  getMigrateWards: p => usePublicApi2().post(`wards/migrates`, p)
};
