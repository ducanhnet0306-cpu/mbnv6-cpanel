import { useApi } from './api';
import { stringify } from 'query-string';

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateApi = () => useApi(SEO_API_URL, true);

const CDN_UPLOAD_URL = process.env.CDN_UPLOAD_URL;
const imageUploadApi = () => useApi(CDN_UPLOAD_URL, true);

export const textlinkServices = {
  getTextlinks: p =>
    usePrivateApi().get(`text-links/cpanel/listing?${stringify(p)}`),
  deleteTextlink: p => usePrivateApi().delete(`text-links/${p.id}`),

  addTextlinks: p => usePrivateApi().post(`text-links`, p),
  addMultipleTextlinks: p =>
    usePrivateApi().upload(`text-links/multi-import`, p)
};
