import { useApi } from './api';

const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);
export const userSettingService = {
  getById: p => usePrivateApi().get(`users/${p.id}/setting`),
  putById: p => usePrivateApi().put(`users/${p.id}/setting`, p)
};
