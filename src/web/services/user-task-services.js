import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';
const usePrivateApi = () => useApi(TRACKING_API_URL, true);

export const userTaskServices = {
  addUserTask: p => usePrivateApi().post(`user-tasks`, p),
  getUserTasks: p => usePrivateApi().get(`user-tasks/listing?${stringify(p)}`),
  getTotalUserTasks: p =>
    usePrivateApi().get(`user-tasks/total?${stringify(p)}`),
  editUserTask: p => usePrivateApi().put('user-tasks', p),
  deleteUserTask: p => usePrivateApi().delete(`user-tasks/${p.id}`, p),
  getUserTask: p => usePrivateApi().get(`user-tasks/${p.id}/detail`),
  getTaskQuantity: p =>
    usePrivateApi().get(`user-tasks/task-quantity?${stringify(p)}`),
  getUserTasksManage: p =>
    usePrivateApi().get(`user-tasks/manage-listing?${stringify(p)}`),
  getTotalUserTasksManage: p =>
    usePrivateApi().get(`user-tasks/manage-total?${stringify(p)}`)
};
