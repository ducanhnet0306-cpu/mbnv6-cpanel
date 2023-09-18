import { useApi } from './api';
import { stringify } from 'query-string';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const exportServices = {
  getSeoExportStatus: p =>
    usePrivateApi().get(`exports/seo-status?${stringify(p)}`),
  exportSeoData: p => usePrivateApi().get(`exports/seos?${stringify(p)}`)
};
