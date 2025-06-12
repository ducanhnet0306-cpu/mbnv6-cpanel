import { stringify } from 'query-string';
import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/';
const useJobPrivateApi = () => useApi(JOB_API_URL, true);

export const orgServices = {
  getList: p => useJobPrivateApi().get(`recruiters/org-audit?${stringify(p)}`),
  getTotal: p =>
    useJobPrivateApi().get(`recruiters/org-audit/total?${stringify(p)}`),
  getById: p => useJobPrivateApi().get(`recruiters/org-audit/${p.id}/detail`),
  submitReviewOrg: p =>
    useJobPrivateApi().post(
      `recruiters/org-audit/${p.recruiter_id}/approved`,
      p
    ),
  getReviewErrors: () => {
    const p = { systable_ids: [700, 701, 702] };
    return useJobPrivateApi().post('recruiters/org-audit/invalid-msg', p);
  },
  getAuditLogs: p =>
    useJobPrivateApi().get(
      `recruiters/org-audit/${p.id}/log-audits?${stringify(p)}`
    ),
  validateEmail: p =>
    useJobPrivateApi().get(`recruiters/org-email-valid?email=${p.email}`)
};
