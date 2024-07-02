import { useApi } from './api';
import { stringify } from 'query-string';

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateApi = () => useApi(SEO_API_URL, true);

const CDN_UPLOAD_URL = process.env.CDN_UPLOAD_URL;
const imageUploadApi = () => useApi(CDN_UPLOAD_URL, true);

export const textlinkServices = {
  getTextlinks: p =>
    usePrivateApi().get(`text-links/cpanel/listing?${stringify(p)}`),
  getTextlinkFilterTitles: p =>
    usePrivateApi().get(`text-links/filter-title?${stringify(p)}`),

  deleteTextlink: p => usePrivateApi().delete(`text-links/${p.id}`, p),

  addTextlinks: p => usePrivateApi().post(`text-links`, p),

  addTextlink: p => usePrivateApi().post(`text-links/cpanel`, p),
  updateTextlink: p => usePrivateApi().put(`text-links/${p.id}`, p),

  addMultipleTextlinks: p =>
    usePrivateApi().upload(`text-links/multi-import`, p)
};
