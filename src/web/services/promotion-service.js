import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const promotionService = {
  getPromotions: p => usePrivateApi().get(`promotions/listing?${stringify(p)}`),
  getTotalPromotions: p =>
    usePrivateApi().get(`promotions/total?${stringify(p)}`),
  addPromotion: p => usePrivateApi().post(`promotions`, p),
  editPromotion: p => usePrivateApi().put(`promotions/${p.id}`, p),
  deletePromotion: p => usePrivateApi().delete(`promotions/${p.id}`),
  getPromotion: p => usePrivateApi().get(`promotions/${p.id}/detail`),
  addPromotionMultiple: p =>
    usePrivateApi().upload('promotions/multi-import', p),
  bulkDeposit: p => usePrivateApi().post('promotions/bulk-deposit', p),
  deposit: p => usePrivateApi().post(`promotions/${p.id}/deposit`, p),
  bulkCreateCoupon: p =>
    usePrivateApi().post('promotions/bulk-create-coupon', p),
  createCoupon: p => usePrivateApi().post(`promotions/${p.id}/create-coupon`, p)
};
