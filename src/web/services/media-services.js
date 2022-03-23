import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/media/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const mediaServices = {
  addMedia: p => usePrivateApi().post(`medias`, p),
  getMediasByReferId: p => {
    return usePrivateApi().get(`medias/${p.referId}/refer`);
  }
};
