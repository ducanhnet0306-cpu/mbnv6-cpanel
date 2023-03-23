import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';
const usePrivateApi = () => useApi(TRACKING_API_URL, true);

export const taskTypeStatusServices = {
  getTaskTypes: p => usePrivateApi().get(`task-types/all`),
  getTaskStatus: p =>
    usePrivateApi().get(`task-status/${p.task_type_id}/by-task-type`)
};
