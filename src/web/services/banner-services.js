import { stringify } from 'query-string';
import { useApi } from './api';

const CMS_API_URL = process.env.MBNV6_API_URL + '/cms/v1/';
// const usePublicApi = () => useApi(LISTING_API_URL, false);
const usePrivateApi = () => useApi(CMS_API_URL, true);

export const bannerServices = {
  getBanners: p => usePrivateApi().get(`banners?${stringify(p)}`),
  publishBanner: p => usePrivateApi().patch(`banners/${p.id}/publish`, p),
  addBanner: p => usePrivateApi().post('banners', p),
  getBanner: p => usePrivateApi().get(`banners/${p.id}`),
  updateBanner: p => usePrivateApi().put(`banners`, p),
  deleteBanner: p => usePrivateApi().delete(`banners/${p.id}`),
  loadSysCodes: p => usePrivateApi().post(`cache/banners?${stringify(p)}`)
};
