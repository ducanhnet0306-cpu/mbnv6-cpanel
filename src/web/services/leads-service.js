import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const My_URL = 'https://localhost:44339/v1/'; /**them de test useMyApi*/

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

const useMyApi = () => useApi(My_URL, true); /**them de test */

export const leadsService = {
  getLeads: p => usePrivateApi().get(`leads/listing?${stringify(p)}`),
  getTotalLeads: p => usePrivateApi().get(`leads/total?${stringify(p)}`),
  editLead: p => usePrivateApi().put(`leads/${p.id}`, p),
  getLead: p => usePrivateApi().get(`leads/${p.id}/detail`),
  getTotalLeads: p => usePrivateApi().get(`leads/total?${stringify(p)}`),
  getStatusLead: p => useMyApi().get(`leads/status`),
  getSourceLead: p => useMyApi().get(`leads/sources`)
};
