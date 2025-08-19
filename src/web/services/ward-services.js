import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const wardServices = {
  addWard: p => usePrivateApi().post(`wards`, p),
  deleteWard: p => usePrivateApi().delete(`wards/${p.id}`),
  editWard: p => usePrivateApi().put(`wards/${p.id}`, p),
  getWardsByDistrictId: p =>
    usePublicApi().get(`wards/${p.districtId}/by-parent`),
  getWardsByCityId: p =>
    usePublicApi().get(`wards/migrates/${p.cityId}/by-city`),
  getWard: p => usePublicApi().get(`wards/${p.id}`),

  getMigrateWards: p => usePrivateApi().post(`wards/migrates`, p),
  getMigrateWardById: p => usePrivateApi().get(`wards/migrates/${p.id}`),
  getWardMerges: p => usePrivateApi().get(`wards/merges?${stringify(p)}`),
  getTotalWardMerges: p =>
    usePrivateApi().get(`wards/merges/total?${stringify(p)}`),
  mappingWardMerges: p =>
    usePrivateApi().put(`wards/merges/${p.id}/mapping`, p),
  updateMigrateWardCompleted: p =>
    usePrivateApi().put(`wards/migrates/${p.id}/completed`, p)
};
