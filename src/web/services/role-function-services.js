import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const roleFunctionServices = {
  addFunctionToRole: p => usePrivateApi().post(`roles/${p.roleId}/function`, p),
  getFunctionsByRoleId: p =>
    usePrivateApi().get(
      `roles/${p.roleId}/function?keyword=${p.keyword}&offset=${p.offset}&limit=${p.limit}`,
      p
    ),
  removeFunctionFromRole: p =>
    usePrivateApi().delete(
      `roles/${p.roleId}/function?function_id=${p.functionId}`,
      p
    )
};
