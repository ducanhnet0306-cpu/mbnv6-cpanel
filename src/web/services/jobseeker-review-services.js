import { stringify } from 'query-string';
import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/cpanel/v1/';

const usePrivateApi = () => useApi(JOB_API_URL, true);

export const jobseekerReviewServices = {
  getJobseeker: p => usePrivateApi().get(`jobseeker/${p.id}/review`),
  getConfig: p => usePrivateApi().get(`common/config`),
  reviewJobseeker: p =>
    usePrivateApi().get(`jobseeker/${p.id}/review?${stringify(p)}`)
};
