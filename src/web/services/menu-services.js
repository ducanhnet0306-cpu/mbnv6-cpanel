import { useApi } from './api';

const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const menuServices = {
  getMenu: () => usePrivateApi().get('menus/self')
};
