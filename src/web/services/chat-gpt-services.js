import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
//const usePrivateApi = () => useApi(IDENTITY_API_URL, true);
const usePrivateApi = () => useApi('https://localhost:44339/v1/', true);

export const chatGPTServices = {
  getChatGPT: p => usePrivateApi().post(`chat-gpt`, p)
};
