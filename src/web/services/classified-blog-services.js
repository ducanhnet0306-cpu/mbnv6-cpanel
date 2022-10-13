import { stringify } from 'query-string';
import { useApi } from './api';

// const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
// const usePrivateApi = () => useApi(LISTING_API_URL, true);

// export const classifiedBlogServices = {
//   addClassifiedBlog: p => usePrivateApi().post(`classified-blogs`, p),
//   deleteClassifiedBlog: p => usePrivateApi().delete(`classified-blogs/${p.id}`),
//   editClassifiedBlog: p => usePrivateApi().put(`classified-blogs/${p.id}`, p),
//   getClassifiedBlog: p =>
//     usePrivateApi().get(`classified-blogs/${p.id}/detail`),
//   getClassifiedBlogs: p =>
//     usePrivateApi().get(`classified-blogs/listing?${stringify(p)}`),
//   getTotalClassifiedBlogs: p => usePrivateApi().get('classified-blogs/total')
// };

const CLASSIFIED_BLOG_LOCAL = 'https://localhost:44334/v1';

const useAddClassifiedBlogApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useDeleteClassifiedBlogApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useEditClassifiedBlogApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useGetClassifiedBlogApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useGetClassifiedBlogsApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useGetTotalClassifiedBlogsApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

export const classifiedBlogServices = {
  addClassifiedBlog: p =>
    useAddClassifiedBlogApi().post(`/classified-blogs`, p),
  deleteClassifiedBlog: p =>
    useDeleteClassifiedBlogApi().delete(`/classified-blogs/${p.id}`),
  editClassifiedBlog: p =>
    useEditClassifiedBlogApi().put(`/classified-blogs/${p.id}`, p),
  getClassifiedBlog: p =>
    useGetClassifiedBlogApi().get(`/classified-blogs/${p.id}/detail`),
  getClassifiedBlogs: p =>
    useGetClassifiedBlogsApi().get(`/classified-blogs/listing?${stringify(p)}`),
  getTotalClassifiedBlogs: () =>
    useGetTotalClassifiedBlogsApi().get('/classified-blogs/total')
};
