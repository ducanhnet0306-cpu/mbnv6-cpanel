import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const userCpanelServices = {
  getRoles: () => usePrivateApi().get('roles/all'),
  getCpanels: p => usePrivateApi().get('users/cpanels?' + stringify(p)),
  deleteCpanel: p => usePrivateApi().delete('users/cpanels/' + p.id),
  addCpanel: p => usePrivateApi().post('users/cpanels/', p),
  getCpanel: p => usePrivateApi().get('users/cpanels/' + p.user_id),
  putCpanel: p => usePrivateApi().put('users/cpanels/' + p.user_id, p)
};
