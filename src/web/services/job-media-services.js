import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/';

const usePrivateApi = () => useApi(JOB_API_URL, true);

export const jobMediaService = {
  deleteById: p =>
    usePrivateApi().delete(`org-medias/${p.id}?user_id=${p.user_id}`)
};
