import { useApi } from './api';

const SEO_API_URL_DataMock = process.env.DataMock + '/v1/cpanel/classifieds/';
const usePrivateApiDataMock = () => useApi(SEO_API_URL_DataMock, true);

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateApi = () => useApi(SEO_API_URL, true);

const IMAGE_UPLOAD = process.env.CDN_URL;
const imageUploadApi = () => useApi(IMAGE_UPLOAD, true);

export const seoServices = {
  getSeo: () => usePrivateApiDataMock().get(`seo`),
  deleteSeo: p => usePrivateApiDataMock().delete(`seo/${p.id}`, p),
  // addSeo: p => {
  //   return new Promise(
  //     (resolve, reject) =>
  //       // Test thành công:
  //       resolve({
  //         success: true,
  //         response: {
  //           id: 1,
  //           code: 'success',
  //           message: 'Thêm mới thành công'
  //         }
  //       })
  //     // Test thất bại (404):
  //     // resolve({
  //     //   success: false,
  //     //   response: { code: 'error', message: 'Thêm mới thất bại' }
  //     // })
  //   );
  // },

  addSeo: p => usePrivateApi().post(`seo`, { entity: p }),

  uploadImage: p => {
    const formData = new FormData();
    formData.append('file', p.file);
    return imageUploadApi().upload('articles', formData);
  },

  editSeo: p => {
    return new Promise(
      (resolve, reject) =>
        // Test thành công:
        resolve({
          success: true,
          response: {
            id: 175808,
            code: 'success',
            message: 'Cập nhật thành công'
          }
        })
      // Test thất bại (404):
      // resolve({
      //   success: false,
      //   response: { code: 'error', message: 'Cập nhật thất bại' }
      // })
    );
  }
};
