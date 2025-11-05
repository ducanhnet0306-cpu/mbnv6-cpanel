import { cdnUrlUpload } from 'utils/cnd-path';
import { useApi } from './api';
import { stringify } from 'query-string';
const version = process.env.NEXT_PUBLIC_VERSION;

// const SEO_LOCAL_API_URL = process.env.SEO_URL + '/v1/seo/';
// const usePrivateApiLocal = () => useApi(SEO_LOCAL_API_URL, true);

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/seo/';
const usePrivateApi = () => useApi(SEO_API_URL, true);

const imageUploadApi = folder => useApi(cdnUrlUpload(folder), true);

export const seoTemplateServices = {
  getSeoTemplates: p => usePrivateApi().get(`templates?${stringify(p)}`),
  deleteSeoTemplate: p => usePrivateApi().delete(`templates/${p.id}`, p),
  // addSeo: p => usePrivateApi().post(`seo`, { entity: p }),

  addSeoTemplate: p => usePrivateApi().post(`templates`, p),
  getSeoTemplate: p => usePrivateApi().get(`templates/${p.id}`),
  putSeoTemplate: p => usePrivateApi().put(`templates/${p.id}`, p),

  uploadImage: p => {
    const formData = new FormData();
    formData.append('file', p.file);
    return imageUploadApi('articles').upload('/articles', formData);
  },

  getPageInitial: p =>
    usePrivateApi().get(
      `templates/page-initial?${stringify({ ...p, v: version })}`
    )
  // editSeo: p => {
  //   return new Promise(
  //     (resolve, reject) =>
  //       // Test thành công:
  //       resolve({
  //         success: true,
  //         response: {
  //           id: 175808,
  //           code: 'success',
  //           message: 'Cập nhật thành công'
  //         }
  //       })
  //     // Test thất bại (404):
  //     // resolve({
  //     //   success: false,
  //     //   response: { code: 'error', message: 'Cập nhật thất bại' }
  //     // })
  //   );
  // }
};
