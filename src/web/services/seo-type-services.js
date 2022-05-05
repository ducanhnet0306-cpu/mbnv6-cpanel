import { useApi } from './api';

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateApi = () => useApi(SEO_API_URL, true);

export const seoTypeServices = {
  getServiceTypes: () => usePrivateApi().get(`seo-types`)
};
