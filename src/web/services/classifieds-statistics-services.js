import { stringify } from 'query-string';
import { useApi } from './api';

const CLASSIFIEDS_STATISTICS_API_URL =
  process.env.MBNV6_API_URL + '/identity/v1/';
const usePrivateApi = () => useApi(CLASSIFIEDS_STATISTICS_API_URL, true);

export const classifiedsStatisticsServices = {
  getClassifiedsStatistics: p =>
    usePrivateApi().get(
      `statistics/classifieds-processes/listing?${stringify(p)}`
    ),
  getTotalClassifiedsStatistics: p =>
    usePrivateApi().get(
      `statistics/classifieds-processes/total?${stringify(p)}`
    )
};
