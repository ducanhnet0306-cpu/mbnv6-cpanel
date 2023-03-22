import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const userTaskServices = {
  addUserTask: p => usePrivateApi().post(`user-tasks`, p),
  getUserTasks: p => usePrivateApi().get(`user-tasks/listing?${stringify(p)}`),
  getTotalUserTasks: p =>
    usePrivateApi().get(`user-tasks/total?${stringify(p)}`)
};
