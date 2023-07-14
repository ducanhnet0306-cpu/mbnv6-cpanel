import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const crmRoleService = {
  getCrmRoles: p => usePrivateApi().get(`crm/crm-roles?${stringify(p)}`),
  getCrmRolesByManageId: p =>
    usePrivateApi().get(`crm/crm-roles/by-manage-group-id?${stringify(p)}`),
  getCrmRolesListing: p =>
    usePrivateApi().get(`crm-roles/listing?${stringify(p)}`),
  getCrmRolesByParent: p =>
    usePrivateApi().get(`crm-roles/${p.parent_id}/by-parent`),
  addCrmRole: p => usePrivateApi().post('crm-roles', p),
  getCrmRoleById: p => usePrivateApi().get(`crm-roles/${p.id}/detail`),
  updateCrmRole: p => usePrivateApi().put('crm-roles', p),
  deleteCrmRole: p => usePrivateApi().delete('crm-roles/' + p.id),
  changeStatus: p => usePrivateApi().put(`crm-roles/${p.id}/is-active`, p)
};
