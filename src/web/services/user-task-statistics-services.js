// import { stringify } from 'query-string';
// import { useApi } from './api';

// const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
// const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

// export const userTaskStatisticsServices = {
//   getUserTaskStatistics: p =>
//     usePrivateApi().get(`statistics/lead-task/listing?${stringify(p)}`),
//   getTotalUserTaskStatistics: p =>
//     usePrivateApi().get(`statistics/lead-task/total?${stringify(p)}`)
// };

import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = 'https://localhost:44339/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const userTaskStatisticsServices = {
  getUserTaskStatistics: p =>
    usePrivateApi().get(`statistics/lead-task/listing?${stringify(p)}`),
  getTotalUserTaskStatistics: p =>
    usePrivateApi().get(`statistics/lead-task/total?${stringify(p)}`)
};
