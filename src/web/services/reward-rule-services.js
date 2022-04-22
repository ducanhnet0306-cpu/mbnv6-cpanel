import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const rewardRuleServices = {
  getRewardRulesAll: () => usePrivateApi().get(`reward-rules/all`),
  addRewardRule: p => usePrivateApi().post('reward-rules', p),
  getRewardRule: p => usePrivateApi().get(`reward-rules/${p.id}`),
  updateRewardRule: p => usePrivateApi().put(`reward-rules/${p.id}`, p)
};
