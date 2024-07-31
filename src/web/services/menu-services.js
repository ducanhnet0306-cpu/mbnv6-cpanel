import { useApi } from './api';
import { stringify } from 'query-string';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const menuServices = {
  getMenu: () => usePrivateApi().get('menus/self'),
  getMenusByParent: p =>
    usePrivateApi().get(`menus/${p.parent_id}/by-parent?${stringify(p)}`),
  addMenu: p => usePrivateApi().post('menus', p),
  updateMenu: p => usePrivateApi().put('menus/' + p.id, p),
  deleteMenu: p => usePrivateApi().delete('menus/' + p.id),
  getMenuById: p => usePrivateApi().get('menus/' + p.id),
  changeStatus: p => usePrivateApi().put(`menus/${p.id}/status`, p),
  clearCache: p => usePrivateApi().post('cache/menus', p),
  getMenuCpanelSelf: () => usePrivateApi().get('menus/cpanel-self')
};
