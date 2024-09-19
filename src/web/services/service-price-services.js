const { useApi } = require('./api');

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const prefix = 'service-prices';
export const servicePriceServices = {
  getServicePricesByServiceId: p =>
    usePrivateApi().get(`${prefix}/${p.id}/by-service-id`),
  getServicePriceById: p => usePrivateApi().get(`${prefix}/${p.id}/detail`),
  createServicePrice: p => usePrivateApi().post(`${prefix}`, p),
  updateServicePrice: p => usePrivateApi().put(`${prefix}/${p.id}`, p),
  deleteServicePrice: p => usePrivateApi().delete(`${prefix}/${p.id}`),
  clearCacheServicePrice: p => usePrivateApi().post(`${prefix}/cache-clear`, p),
  getServiceCacheInterval: () =>
    usePrivateApi().get(`${prefix}/service-cache-interval`)
};
