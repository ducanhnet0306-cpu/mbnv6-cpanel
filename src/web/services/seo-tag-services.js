import { useApi } from './api';
import { stringify } from 'query-string';

const SEO_TAG_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateApi = () => useApi(SEO_TAG_API_URL, true);

export const seoTagServices = {
  getSeoTagsListing: p =>
    usePrivateApi().get(`seo-tags/listing?${stringify(p)}`),
  getSeoTagsTotal: p => usePrivateApi().get(`seo-tags/total?${stringify(p)}`),
  getSeoTag: p => usePrivateApi().get(`seo-tags/${p.id}/detail`),

  addSeoTag: p => usePrivateApi().post(`seo-tags`, p),
  deleteSeoTag: p => usePrivateApi().delete(`seo-tags/${p.id}`),
  putSeoTag: p => usePrivateApi().put(`seo-tags/${p.id}`, p),
  putRefreshTag: p => usePrivateApi().put(`seo-tags/refresh`, p)
};
