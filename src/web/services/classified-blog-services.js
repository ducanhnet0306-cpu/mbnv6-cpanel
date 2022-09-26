import { useApi } from './api';

const CLASSIFIED_BLOG_LOCAL = 'https://localhost:44334/v1';

const useAddClassifiedBlogApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useDeleteClassifiedBlogApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useEditClassifiedBlogApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useGetClassifiedBlogApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

const useGetClassifiedBlogsApi = () => useApi(CLASSIFIED_BLOG_LOCAL, true);

export const classifiedBlogServices = {
  addClassifiedBlog: p =>
    useAddClassifiedBlogApi().post(`/classified-blogs`, p),
  deleteClassifiedBlog: p =>
    useDeleteClassifiedBlogApi().delete(`/classified-blogs/${p.id}`),
  editClassifiedBlog: p =>
    useEditClassifiedBlogApi().put(`/classified-blogs/${p.id}`, p),
  getClassifiedBlog: p =>
    useGetClassifiedBlogApi().get(`/classified-blogs/${p.id}/detail`),
  getClassifiedBlogs: () => useGetClassifiedBlogsApi().get(`/classified-blogs`)
};
