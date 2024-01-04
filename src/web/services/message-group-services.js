import { stringify } from 'query-string';
import { useApi } from './api';

const MAIL_API_URL = process.env.MBNV6_API_URL + '/mail/v1/';
const usePrivateApi = () => useApi(MAIL_API_URL, true);

export const messageGroupServices = {
  getMessageGroups: p =>
    usePrivateApi().get(`message-groups/listing?${stringify(p)}`),
  getTotalMessageGroups: p =>
    usePrivateApi().get(`message-groups/total?${stringify(p)}`),
  createMessageGroups: p => usePrivateApi().post(`message-groups`, p),
  updateMessageTypeIdsMessageGroups: p =>
    usePrivateApi().put(`message-groups/${p.id}/message-type-ids`, p),
  deleteMessageGroups: p => usePrivateApi().delete(`message-groups/${p.id}`),
  updateMessageGroups: p => usePrivateApi().put(`message-groups/${p.id}`, p)
};
