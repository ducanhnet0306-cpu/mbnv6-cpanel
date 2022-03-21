import { useApi } from './api';

const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';
const usePublicApi = () => useApi(IDENTITY_API_URL, false);

export const otpServices = {
  sendOtp: p => usePublicApi().post('otps/send', p),
  verifyOtp: p => usePublicApi().post('otps/verify', p)
};
