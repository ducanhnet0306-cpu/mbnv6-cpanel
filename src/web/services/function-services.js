import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const functionServices = {
  addFunction: p => usePrivateApi().post(`functions`, p),
  deleteFunction: p => usePrivateApi().delete(`functions/${p.id}`, p),
  editFunction: p => usePrivateApi().put(`functions/${p.id}`, p),
  getFunction: p => usePrivateApi().get(`functions/${p.id}`),
  getFunctions: p => usePrivateApi().get(`functions?${stringify(p)}`),
  getRolesByFunctionId: p =>
    usePrivateApi().get(`roles/by-function?${stringify(p)}`)
};
