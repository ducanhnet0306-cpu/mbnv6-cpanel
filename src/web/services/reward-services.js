import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const rewardServices = {
  getRewards: p => usePrivateApi().get(`rewards?${stringify(p)}`),
  publishReward: p => usePrivateApi().put(`rewards/${p.id}/enabled`, p),
  deleteReward: p => usePrivateApi().delete(`rewards/${p.id}`),
  addReward: p => usePrivateApi().post(`rewards`, p),
  updateReward: p => usePrivateApi().put(`rewards/${p.id}`, p),
  getRewardById: p => usePrivateApi().get(`rewards/${p.id}`),
  getRewardsByCode: p => usePrivateApi().get(`rewards/by-code?${stringify(p)}`),
  setRewardsDefault: p => usePrivateApi().post(`rewards/set-default`, p)
};
