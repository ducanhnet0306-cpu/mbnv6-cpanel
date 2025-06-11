import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const usePublicApi = () => useApi(IDENTITY_API_URL, false);
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const otpServices = {
  sendOtp: p => usePrivateApi().post('otps/cpanel-send', p),
  verifyOtp: p => usePublicApi().post('otps/verify', p),
  getOtp: p => usePrivateApi().get('otps?phone=' + p.phone),
  cpanelSendOtp: p => usePrivateApi().post('otps/cpanel-send', p),
  phoneValid: p => usePrivateApi().post('otps/phone-valid', p),
  unlockOtp: p => usePrivateApi().put('otps/unlock', p)
};
