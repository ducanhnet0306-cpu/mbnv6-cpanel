import { useApi } from './api';

const API_URL = process.env.MBNV6_API_URL;

const usePublicJobService = () => useApi(`${API_URL}/job/v1`);

export const commonServices = {
  getJobConfig: () => usePublicJobService().get('/common/config')
};
