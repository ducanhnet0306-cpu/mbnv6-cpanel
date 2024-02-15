import { stringify } from 'query-string';
import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';

const usePrivateApi = () => useApi(TRACKING_API_URL, true);

export const cdrsServices = {
  getCallDetailRecords: p =>
    usePrivateApi().get(`cdrs/listing?${stringify(p)}`),
  getCallDetailRecordsTotal: p =>
    usePrivateApi().get(`cdrs/total?${stringify(p)}`),
  getListOfTypes: () => usePrivateApi().get(`cdrs/syscodes`),
  getCallDetailRecordsByPhone: p =>
    usePrivateApi().get(`cdrs/by-phone?${stringify(p)}`)
};
