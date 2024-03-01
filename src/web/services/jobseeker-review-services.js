import { stringify } from 'query-string';
import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/v1/';

const usePrivateApi = () => useApi(JOB_API_URL, true);

export const jobseekerReviewServices = {
  getJobseeker: p => usePrivateApi().get(`jobseekers/${p.id}`),
  getJobseekerSeft: p => usePrivateApi().get(`jobseekers?self?${stringify(p)}`)
};
