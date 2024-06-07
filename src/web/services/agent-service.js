import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const MAIL_API_URL = process.env.MBNV6_API_URL + '/mail/v1/';
// const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);
const usePrivateMailApi = () => useApi(MAIL_API_URL, true);

export const agentServices = {
  getAgents: p => usePrivateApi().get(`agents?${stringify(p)}`),
  deleteAgent: p => usePrivateApi().delete(`agents/${p.id}`, p),
  getAgent: p => usePrivateApi().get(`agents/${p.id}`),
  updateAgent: p => usePrivateApi().put(`agents/${p.user_id}`, p),
  reviewAgent: p => usePrivateApi().put(`agents/${p.id}/review`, p),
  getAgentSelfChilds: p =>
    usePrivateApi().get(`agents/${p.parent_id}/self-childs?${stringify(p)}`),
  addInvitation: p => usePrivateApi().post(`agents/${p.id}/invites`, p),
  getCommissionTypes: p => usePrivateApi().get(`agents/commission-types`),
  updateAgentCommission: p =>
    usePrivateApi().put(`agents/${p.id}/commission`, p),
  addAgent: p => usePrivateApi().post(`agents/${p.id}`, p),
  getByPhone: p =>
    usePrivateApi().get(`users/by-phone?phone=${p.phone}&check_is_agent=true`),

  getStatisticMember: p =>
    usePrivateApi().get(`agents/statistic-member?user_id=${p.user_id}`),

  getStatisticTransaction: p =>
    usePrivateApi().get(`agents/statistic-transaction?${stringify(p)}`),

  getStatisticCommission: p =>
    usePrivateApi().get(`agents/statistic-commission?${stringify(p)}`),

  getStatisticInvoice: p =>
    usePrivateApi().get(`agents/statistic-invoice?${stringify(p)}`),

  getStatisticPosting: p =>
    usePrivateApi().get(`agents/statistic-posting?${stringify(p)}`),

  getStatisticCommissionListing: p =>
    getTotalWrapper('agents/statistic-commission', p, '/listing'),

  getStatisticCommissionType: p =>
    usePrivateApi().get(
      `agents/statistic-commission-type/total?${stringify(p)}`
    ),
  resendNotifyUpgrade: p =>
    usePrivateMailApi().put(`inboxes/${p.id}/agents/resend-notify-upgrade`)
};

async function getTotalWrapper(uri, p, path = '') {
  let totalResponse = {};
  if (p.total_only) {
    const { response } = await usePrivateApi().get(
      `${uri}/total?${stringify(p)}`
    );
    totalResponse = response;
  }
  const newP = { ...p };
  delete newP.total_only;
  const ret = await usePrivateApi().get(`${uri}${path}?${stringify(newP)}`);
  ret.response = { ...totalResponse, ...ret.response };
  return ret;
}
