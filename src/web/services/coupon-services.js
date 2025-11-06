import { useApi } from './api';
import { stringify } from 'query-string';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';

const useWalletPrivateApi = () => useApi(WALLET_API_URL, true);

export const couponServices = {
  getCoupons: p => useWalletPrivateApi().get(`coupons?${stringify(p)}`),
  getRewards: p => useWalletPrivateApi().get(`rewards/all`),
  getRewardsBySite: p =>
    useWalletPrivateApi().get(`rewards/by-site?${stringify(p)}`),
  getRewardRulesBySite: p =>
    useWalletPrivateApi().get(`reward-rules/by-site?${stringify(p)}`),
  getRewardTypes: p => useWalletPrivateApi().get(`reward-types/all`),
  getRewardRules: () => useWalletPrivateApi().get('reward-rules/all'),
  getTotalCoupons: p =>
    useWalletPrivateApi().get(`coupons/total?${stringify(p)}`),

  activeCoupon: p => useWalletPrivateApi().put(`coupons/${p.id}/active`, p),
  getCoupon: p => useWalletPrivateApi().get('coupons/my-coupons/' + p.id),
  addCoupon: p => useWalletPrivateApi().post('coupons', p),
  updateCoupon: p => useWalletPrivateApi().put('coupons/' + p.id, p)
};
