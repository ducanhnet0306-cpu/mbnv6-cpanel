import { useApi } from './api';

const TRACKING_API_URL = process.env.MBNV6_API_URL + '/tracking/v1/';
const usePrivateApi = () => useApi(TRACKING_API_URL, true);
//const usePrivateApi = () => useApi('https://localhost:44331/v1/', true);

export const chatGPTServices = {
  postChatGPT: p => usePrivateApi().post(`chat-gpt`, p)
};
