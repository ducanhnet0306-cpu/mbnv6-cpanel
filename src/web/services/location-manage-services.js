import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/cpanel/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const locationManageServices = {
  getLocations: p => usePrivateApi().get(`locations/listing?${stringify(p)}`),
  getTotalLocations: p =>
    usePrivateApi().get(`locations/total?${stringify(p)}`),
  getLocationsByDistrictId: p =>
    usePrivateApi().get(
      `locations/${p.district_id}/by-district?${stringify(p)}`
    ),
  buildUrl: p => usePrivateApi().post(`locations/build-url?${stringify(p)}`)
};
