import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const leadsService = {
  getLeads: p => usePrivateApi().get(`leads/listing?${stringify(p)}`),
  getTotalLeads: p => usePrivateApi().get(`leads/total?${stringify(p)}`),
  editStatusLead: p => usePrivateApi().put(`leads/${p.id}/status`, p),
  getLead: p => usePrivateApi().get(`leads/${p.id}/detail`),
  getStatusLead: p => usePrivateApi().get(`leads/status`),
  getSourceLead: p => usePrivateApi().get(`leads/sources`),
  getStatusStatistics: p => usePrivateApi().get(`leads/status-statistics`),
  postLockLead: p => usePrivateApi().post(`leads/lock`, p),
  postTransferLead: p => usePrivateApi().post(`leads/transfer`, p),
  getLeadsManage: p =>
    usePrivateApi().get(`leads/manage/listing?${stringify(p)}`),
  getTotalLeadsManage: p =>
    usePrivateApi().get(`leads/manage/total?${stringify(p)}`),
  getLeadByPhone: p =>
    usePrivateApi().get(`leads/manage-by-phone?${stringify(p)}`),
  click2Call: p => usePrivateApi().post(`leads/${p.id}/click2call`, p),
  addLeadBySale: p => usePrivateApi().post(`leads/add-by-sale`, p),
  selfAssignedLead: p => usePrivateApi().put(`leads/${p.id}/self-assigned`, p),
  deleteSelfAssignedLead: p =>
    usePrivateApi().delete(`leads/${p.id}/self-assigned`, p)
};
