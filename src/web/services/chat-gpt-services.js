import { stringify } from 'query-string';
import { useApi } from './api';

const CHAT_GPT_API_URL = process.env.MBNV6_API_URL + '/v1/chat-gpt/';

const usePrivateApi = () => useApi(CHAT_GPT_API_URL, true);

export const chatGPTServices = {
  getChatGPT: p => usePrivateApi().get(`?${stringify(p)}`)
};
