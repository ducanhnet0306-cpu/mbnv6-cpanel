import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const userCpanelServices = {
  getRoles: () => usePrivateApi().get('roles/all'),
  getCpanels: p => usePrivateApi().get('usercpanels?' + stringify(p)),
  deleteCpanel: p => usePrivateApi().delete('usercpanels/' + p.id),
  addCpanel: p => usePrivateApi().post('usercpanels/' + p.user_id, p),
  getCpanel: p => usePrivateApi().get('usercpanels/' + p.user_id),
  putCpanel: p => usePrivateApi().put('usercpanels/' + p.user_id, p),
  checkPhone: p =>
    usePrivateApi().get('users/by-phone?is_check_cpanel=true&phone=' + p.phone),
  manageTransfer: p => usePrivateApi().put('usercpanels/manage-transfer', p)
};
