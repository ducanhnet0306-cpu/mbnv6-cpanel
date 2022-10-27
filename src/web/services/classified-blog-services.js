import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const classifiedBlogServices = {
  addClassifiedBlog: p => usePrivateApi().post(`classified-blogs`, p),
  deleteClassifiedBlog: p => usePrivateApi().delete(`classified-blogs/${p.id}`),
  editClassifiedBlog: p => usePrivateApi().put(`classified-blogs/${p.id}`, p),
  getClassifiedBlog: p =>
    usePrivateApi().get(`classified-blogs/${p.id}/detail`),
  getClassifiedBlogs: p =>
    usePrivateApi().get(`classified-blogs/listing?${stringify(p)}`),
  getTotalClassifiedBlogs: p =>
    usePrivateApi().get(`classified-blogs/total?${stringify(p)}`)
};
