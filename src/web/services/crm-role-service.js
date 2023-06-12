import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const crmRoleService = {
  getCrmRoles: p => usePrivateApi().get(`crm/crm-roles?${stringify(p)}`),
  getCrmRolesByManageId: p =>
    usePrivateApi().get(`crm/crm-roles/by-manage-group-id?${stringify(p)}`)
};
