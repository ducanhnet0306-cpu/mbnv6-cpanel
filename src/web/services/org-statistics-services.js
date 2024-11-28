import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/';

const useIdentityPrivateApi = () => useApi(IDENTITY_API_URL, true);
const useJobPrivateApi = () => useApi(JOB_API_URL, true);

export const orgStatisticsServices = {
  getStatistics: p =>
    useIdentityPrivateApi().get(
      `organizations/recruiter-verified-statistics?${stringify(p)}`
    ),
  getListOrg: p =>
    useJobPrivateApi().get(
      `organizations/recruiter-verified/${p.user_id}/by-level?${stringify(p)}`
    )
};
