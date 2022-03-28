import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL_DataMock =
  process.env.DataMock + '/v1/cpanel/classifieds/';
const usePrivateApi2 = () => useApi(LISTING_API_URL_DataMock, true);
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePublicApi = () => useApi(LISTING_API_URL, false);
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const classifiedServices = {
  getClassifiedNotExpired: p =>
    usePrivateApi().get(`cpanel/classifieds/statistic-by-user?${stringify(p)}`),
  transfer: p => usePrivateApi().post('cpanel/classifieds/transfer', p),
  // classified.
  //getClassifiedByPhoneNumber: p => usePrivateApi().get(`classified/${p.id}`, p),
  getClassifiedByPhoneNumber: p => {
    return new Promise(
      (resolve, reject) =>
        // Test thành công:
        resolve({ success: true, response: { total: 1 } })
      // Test thất bại (400):
      // resolve({success: false, response: {code: 'error', message: 'Không tìm thấy'}})
    );
  },

  restoreClassified: p => {
    // return usePrivateApi().post('/v1/cpanel/classifieds/restore', p)}
    return new Promise(
      (resolve, reject) =>
        // Test thành công:
        resolve({
          success: true,
          response: { code: 'success', message: 'Phục hồi tin thành công' }
        })
      // Test thất bại (404):
      // resolve({
      //   success: false,
      //   response: { code: 'error', message: 'Phục hồi tin thất bại' }
      // })
    );
  },
  getClassifieds: () => usePrivateApi2().get(`classifieds`),
  // classified.
  undoClassifieds: p => usePrivateApi().put(`classifieds/${p.id}/undelete`, p)
};
