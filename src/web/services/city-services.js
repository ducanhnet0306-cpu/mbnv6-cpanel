import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const LISTING_API_URL_2 = process.env.MBNV6_API_URL + '/listing/v2/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);
const usePublicApi2 = () => useApi(LISTING_API_URL_2, false);

export const cityServices = {
  // City.
  addCity: p => usePublicApi().post(`cities`, p),
  deleteCity: p => usePrivateApi().delete(`cities/${p.id}`, p),
  editCity: p => usePublicApi().put(`cities/${p.id}`, p),
  getCity: p => usePublicApi().get(`cities/${p.id}`),
  getCities: () => usePublicApi().get(`cities/0/by-parent`),
  getCitiesConfig: () => usePublicApi().get('cities/config'),
  getCitiesV2: () => usePublicApi2().get('cities'),

  // District.
  addDistrict: p => usePrivateApi().post(`cities/${p.cityId}/by-parent`, p),
  getDistrictsByCityId: p => usePublicApi().get(`cities/${p.cityId}/by-parent`)
};
