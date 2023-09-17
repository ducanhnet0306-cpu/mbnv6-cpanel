import { useApi } from './api';
import { stringify } from 'query-string';

// const SEO_LOCAL_API_URL = process.env.SEO_URL + '/v1/seo/';
// const usePrivateApiLocal = () => useApi(SEO_LOCAL_API_URL, true);

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateApi = () => useApi(SEO_API_URL, true);

const IMAGE_UPLOAD = process.env.CDN_URL;
const imageUploadApi = () => useApi(IMAGE_UPLOAD, true);

export const seoServices = {
  getSeos: p => usePrivateApi().get(`seo?${stringify(p)}`),
  deleteSeo: p => usePrivateApi().delete(`seo/${p.id}`),

  addSeo: p => usePrivateApi().post(`seo`, { entity: p }),
  getSeo: p => usePrivateApi().get(`seo/${p.id}/edit`),
  putSeo: p => usePrivateApi().put(`seo/${p.id}`, p),
  putSeoApprove: p => usePrivateApi().put(`seo/${p.id}/approve`, p),

  uploadImage: p => {
    const formData = new FormData();
    formData.append('file', p.file);
    return imageUploadApi().upload('articles', formData);
  },

  getPageInitial: p =>
    usePrivateApi().get(`seo/templates/page-initial?${stringify(p)}`),
  publish: p => usePrivateApi().put(`seo/${p.id}/publish`, p),
  getSeoTags: p => usePrivateApi().get(`seo/seo-tags/${p.category_id}`),
  addSeoTags: p => usePrivateApi().post('seo/tag', p),
  applySeo: p => usePrivateApi().post(`seo/${p.id}/apply`),
  getSeoExportStatus: p =>
    usePrivateApi().get(`seo/exports/seo-status?${stringify(p)}`),
  exportSeoData: p => usePrivateApi().get(`seo/exports/seos?${stringify(p)}`)
};
