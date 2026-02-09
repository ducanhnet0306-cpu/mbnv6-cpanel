import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const classifiedScheduleServices = {
  restoreClassifiedSchedule: p =>
    usePrivateApi().post('classified-schedules', p),
  activeClassifiedSchedule: p =>
    usePrivateApi().put(`classified-schedules/${p.id}/active`),
  transferService: p =>
    usePrivateApi().put(`classified-schedules/${p.id}/service-transfer`, p),
  transferServiceJob: p =>
    usePrivateApi().put(`classified-schedules/job-service-transfer`, p),
  updateClassifiedSchedule: p =>
    usePrivateApi().put(`classified-schedules/${p.id}`, p),
  deleteClassifiedSchedule: p =>
    usePrivateApi().delete(`classified-schedules/${p.id}`)
};
