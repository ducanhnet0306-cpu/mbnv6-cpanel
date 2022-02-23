import { useApi } from './api';

//const usePrivateApi = () => useApi(process.env.MBNV6_API_URL, true);
//const usePublicApi = () => useApi(process.env.MBNV6_API_URL, false);
const LISTING_API_URL_DataMock =
  process.env.DataMock + '/v1/cpanel/classifieds/';
const usePrivateApi = () => useApi(LISTING_API_URL_DataMock, true);
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
//const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const classifiedServices = {
  getClassifiedNotExpired: p => {
    // TODO: Gọi api thiệt khi api đã sẵn sàng.
    // return usePrivateApi().get(`/v1/cpanel/classifieds/statistic-by-user?phone=${p.phone}`)
    return new Promise(
      (resolve, reject) =>
        // Test thành công:
        resolve({ success: true, response: { total: 1 } })
      // Test thất bại (400):
      // resolve({success: false, response: {code: 'error', message: 'Không tìm thấy'}})
    );
  },
  transfer: p => {
    // TODO: Gọi api thiệt khi api đã sẵn sàng
    // return usePrivateApi().post('/v1/cpanel/classifieds/transfer', p)}
    return new Promise(
      (resolve, reject) =>
        // Test thành công:
        resolve({
          success: true,
          response: { code: 'success', message: 'Chuyển tin thành công' }
        })
      // Test thất bại (404):
      // resolve({
      //   success: false,
      //   response: { code: 'error', message: 'Chuyển tin thất bại' }
      // })
    );
  },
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
  getClassifieds: () => usePrivateApi().get(`classifieds`)
};
