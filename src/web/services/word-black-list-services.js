import { useApi } from './api';

const SEO_API_URL = process.env.MBNV6_API_URL + '/seo/v1/';
const usePrivateApi = () => useApi(SEO_API_URL, true);
const usePublicApi = () => useApi(SEO_API_URL, false);

export const wordBlackListServices = {
  addBlackListWord: p => usePrivateApi().post(`word-black-list`, p),
  deleteBlackListWord: p => usePrivateApi().delete(`word-black-list/${p.id}`),
  editBlackListWord: p => usePrivateApi().put(`word-black-list/${p.id}`, p),
  getBlackListWordById: p => usePrivateApi().get(`word-black-list/${p.id}`),
  getWordBlackList: p =>
    usePrivateApi().get(
      `word-black-list?keyword=${p.keyword}&offset=${p.offset}`
    )
};
