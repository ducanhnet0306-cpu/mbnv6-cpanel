import { stringify } from 'query-string';
import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/cpanel/';

const usePrivateApi = () => useApi(JOB_API_URL, true);

export const recruiterServices = {
  getRecruiterCredits: p =>
    usePrivateApi().get(`recruiter-credit?${stringify(p)}`)
};
