import { useApi } from './api';
import { stringify } from 'query-string';

const CMS_API_URL = process.env.MBNV6_API_URL + '/cms/v1/';
const usePrivateApi = () => useApi(CMS_API_URL, true);

export const newsServices = {
  getCategoriesConfig: p => usePrivateApi().get(`categories/config`),
  filterNews: p => usePrivateApi().get(`news?${stringify(p)}`),
  deleteNews: p => usePrivateApi().delete(`news/${p.id}`),
  focusesNews: p => usePrivateApi().put(`news/${p.id}/focuses`, p),
  getNews: p => usePrivateApi().get(`news/by-id/${p.id}`),
  updateNews: p => usePrivateApi().put(`news/${p.id}`, p),
  addNews: p => usePrivateApi().post(`news`, p),

  filterNewsFocuses: p =>
    usePrivateApi().get(`news-focuses?${stringify(p)}`, p),
  deleteNewsFocuses: p => usePrivateApi().delete(`news-focuses/${p.id}`),
  loadNews: p => usePrivateApi().post(`cache/news?${stringify(p)}`)
};
