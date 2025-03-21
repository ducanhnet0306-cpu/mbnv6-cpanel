import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const postingServices = {
  getPostingGroups: () => usePublicApi().get(`postings/groups`),
  getPostingConfig: p => usePublicApi().get('postings/config/' + p.flow_id),
  getJobPostingConfig: p => usePublicApi().get('jobpostings/config')
};
