import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const rewardRuleServices = {
  getRewardRulesAll: () => usePrivateApi().get(`reward-rules/all`),
  addRewardRule: p => usePrivateApi().post('reward-rules', p),
  deleteRewardRule: p => usePrivateApi().delete(`reward-rules/${p.id}`),
  getRewardRule: p => usePrivateApi().get(`reward-rules/${p.id}`),
  getRewardRules: p => usePrivateApi().get(`reward-rules?${stringify(p)}`),
  updateRewardRule: p => usePrivateApi().put(`reward-rules/${p.id}`, p),
  setDisplayRewardRule: p =>
    usePrivateApi().put(`reward-rules/${p.id}/enabled`, p)
};
