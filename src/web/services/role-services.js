import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const roleServices = {
  addRole: p => usePrivateApi().post(`roles`, p),
  deleteRole: p => usePrivateApi().delete(`roles/${p.id}`),
  editRole: p => usePrivateApi().put(`roles/${p.id}`, p),
  getRole: p => usePrivateApi().get(`roles/${p.id}`, p),
  getRoles: p => usePrivateApi().get(`roles?${stringify(p)}`),
  getUsersByRoleId: p =>
    usePrivateApi().get(
      `roles/${p.id}/users?keyword=${p.keyword}&offset=${p.offset}&limit=${p.limit}`
    )
};
