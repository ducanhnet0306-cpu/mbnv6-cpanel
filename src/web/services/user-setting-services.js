import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);
export const userSettingService = {
  getById: p => usePrivateApi().get(`users/${p.id}/setting`),
  putById: p => usePrivateApi().put(`users/${p.id}/setting`, p)
};
