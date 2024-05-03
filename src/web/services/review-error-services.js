import { stringify } from 'query-string';
import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/cpanel/';

const usePrivateApi = () => useApi(JOB_API_URL, true);

export const ReviewErrorServices = {
  getReviewErrors: p =>
    usePrivateApi().get(`jobseekers/review-errors?${stringify(p)}`),
  updatePublicReviewError: p =>
    usePrivateApi().put(`jobseekers/review-errors/${p.id}/publish`, p),
  getReviewError: p => usePrivateApi().get(`jobseekers/${p.id}/review-errors`),
  addReviewError: p => usePrivateApi().post(`jobseekers/review-errors`, p),
  updateReviewError: p =>
    usePrivateApi().put(`jobseekers/review-errors/${p.id}`, p)
};
