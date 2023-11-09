import { useApi } from './api';
import { stringify } from 'query-string';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const menuRoleServices = {
  getStatusUsingMenu: p => usePrivateApi().get(`menu-roles/${p?.role_id}`),
  updateStatusUsingMenu: p => usePrivateApi().put(`menu-roles`, p)
};
