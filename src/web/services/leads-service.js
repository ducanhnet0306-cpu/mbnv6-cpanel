import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const leadsService = {
  getLeads: p => usePrivateApi().get(`leads/listing?${stringify(p)}`),
  getTotalLeads: p => usePrivateApi().get(`leads/total?${stringify(p)}`),
  editLead: p => usePrivateApi().put(`leads/${p.id}`, p),
  getLead: p => usePrivateApi().get(`leads/${p.id}/detail`),
  getTotalLeads: p => usePrivateApi().get(`leads/total?${stringify(p)}`),
  getStatusLead: p => usePrivateApi().get(`leads/status`),
  getSourceLead: p => usePrivateApi().get(`leads/sources`)
};
