import { useApi } from './api';

const MAIL_API_URL = process.env.MBNV6_API_URL + '/mail/v1/';
const usePrivateApi = () => useApi(MAIL_API_URL, true);

export const messageTypeServices = {
  getMessageTypes: () => usePrivateApi().get(`messages/types`)
};
