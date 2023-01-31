import { stringify } from 'query-string';
import { useApi } from './api';

const CLASSIFIEDS_STATISTICS_API_URL = 'https://localhost:44339/v1/';
const usePrivateApi = () => useApi(CLASSIFIEDS_STATISTICS_API_URL, true);

export const classifiedsStatisticsServices = {
  //getClassifiedsStatistics: p => usePrivateApi().post('classifieds-statistics', p),
  getClassifiedsStatistics: p =>
    usePrivateApi().get(`statistics/classifieds-processes?${stringify(p)}`)
};
