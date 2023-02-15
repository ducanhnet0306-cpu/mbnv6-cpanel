import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const serviceOffersServices = {
  getServiceOffers: p =>
    usePrivateApi().get(`service-offers/listing?${stringify(p)}`),
  getTotalServiceOffers: p =>
    usePrivateApi().get(`service-offers/total?${stringify(p)}`),
  addServiceOffers: p => usePrivateApi().post(`service-offers`, p),
  editServiceOffers: p => usePrivateApi().put(`service-offers/${p.id}`, p),
  deleteServiceOffers: p => usePrivateApi().delete(`service-offers/${p.id}`),
  getServiceOffersDetail: p =>
    usePrivateApi().get(`service-offers/${p.id}/detail`)
};
