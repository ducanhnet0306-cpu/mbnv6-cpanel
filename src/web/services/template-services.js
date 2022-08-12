import { stringify } from 'query-string';
import { useApi } from './api';

const MAIL_API_URL = process.env.MBNV6_API_URL + '/mail/v1/';
const usePrivateApi = () => useApi(MAIL_API_URL, true);

export const templateServices = {
  getTemplates: p => usePrivateApi().get('templates?' + stringify(p)),
  deleteTemplate: p => usePrivateApi().delete('templates/' + p.id),
  getTemplate: p => usePrivateApi().get('templates/' + p.id),
  addTemplate: p => usePrivateApi().post('templates', p),
  editTemplate: p => usePrivateApi().put('templates/' + p.id, p)
};
