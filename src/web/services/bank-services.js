import { useApi } from './api';
import { stringify } from 'query-string';
const API_URL = process.env.MBNV6_API_URL + '/v1/banks/';

const usePrivateApi = () => useApi(API_URL, true);

export const bankServices = {
  getKeyCaptcha: p => usePrivateApi().get(`check?${stringify(p)}`),
  getImageCaptcha: p => usePrivateApi().get(`status?${stringify(p)}`),
  authCaptcha: p => usePrivateApi().post(`captcha`, p)
};
