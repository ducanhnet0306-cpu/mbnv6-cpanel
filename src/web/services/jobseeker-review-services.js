import { stringify } from 'query-string';
import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/';

const usePrivateApi = () => useApi(JOB_API_URL, true);

export const jobseekerReviewServices = {
  getJobseeker: p => usePrivateApi().get(`cpanel/jobseekers/${p.id}/review`),
  getConfig: p => usePrivateApi().get(`common/config`),
  reviewJobseeker: p =>
    usePrivateApi().put(`cpanel/jobseekers/${p.id}/review`, p),
  getJobseekerReviewNext: p =>
    usePrivateApi().get(`cpanel/jobseekers/review-next?${stringify(p)}`)
};
