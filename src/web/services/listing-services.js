import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const listingServices = {
  getCities: p => usePublicApi().get(`/v1/cities`),

  addWard: p => usePrivateApi().post(`/v1/wards`, p),
  deleteWard: p => usePrivateApi().delete(`/v1/wards/${p.id}`),
  editWard: p => usePrivateApi().put(`/v1/wards/${p.id}`, p),
  getWardsByDistrictId: p =>
    usePublicApi().get(`/v1/wards/${p.districtId}/by-parent`),
  getWardById: p => usePublicApi().get(`/v1/wards/${p.id}`)
};
