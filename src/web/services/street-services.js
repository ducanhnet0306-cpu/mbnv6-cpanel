import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const streetServices = {
  getStreetsByDistrictId: p =>
    usePublicApi().get(`streets/${p.districtId}/by-parent`)
};
