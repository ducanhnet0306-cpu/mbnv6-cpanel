import { stringify } from 'query-string';
import { useApi } from './api';

const MAIL_API_URL = process.env.MBNV6_API_URL + '/mail/v1/';
const usePrivateApi = () => useApi(MAIL_API_URL, true);

export const messageServices = {
  getMessages: p => usePrivateApi().get(`messages?${stringify(p)}`),
  getMessage: p => usePrivateApi().get(`messages/${p.id}/detail`),
  createMessage: p => usePrivateApi().post(`messages`, p),
  updateMessage: p => usePrivateApi().put(`messages/${p.id}`, p),
  enableMessage: p =>
    usePrivateApi().put(`messages/${p.id}/enabled`, {
      is_enabled: p.is_enabled
    }),
  deleteMessage: p => usePrivateApi().delete(`messages/${p.id}`)
};
