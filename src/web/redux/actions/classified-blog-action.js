import { action, createRequestTypes, utilAction } from '.';
import { classifiedBlogServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const classifiedBlogAction = {
  addClassifiedBlog: { ...createRequestTypes('SEO_ADD_CLASSIFIED_BLOG') },
  deleteClassifiedBlog: { ...createRequestTypes('SEO_DELETE_CLASSIFIED_BLOG') },
  editClassifiedBlog: { ...createRequestTypes('SEO_EDIT_CLASSIFIED_BLOG') },
  getClassifiedBlog: { ...createRequestTypes('SEO_GET_CLASSIFIED_BLOG') },
  getClassifiedBlogs: { ...createRequestTypes('SEO_GET_CLASSIFIED_BLOGS') },
  getTotalClassifiedBlogs: {
    ...createRequestTypes('SEO_GET_TOTAL_CLASSIFIED_BLOGS')
  },

  CLEAN_MESSAGE: 'CLASSIFIED_BLOG_CLEAN_MESSAGE',
  cleanMessage: () => action(classifiedBlogAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = classifiedBlogAction.saga;
      const items = [
        saga.watchAddClassifiedBlog,
        saga.watchDeleteClassifiedBlog,
        saga.watchEditClassifiedBlog,
        saga.watchGetClassifiedBlog,
        saga.watchGetClassifiedBlogs,
        saga.watchGetTotalClassifiedBlogs
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddClassifiedBlog() {
      yield takeEvery(
        classifiedBlogAction.addClassifiedBlog.REQUEST,
        addClassifiedBlog
      );
    },

    *watchEditClassifiedBlog() {
      yield takeEvery(
        classifiedBlogAction.editClassifiedBlog.REQUEST,
        editClassifiedBlog
      );
    },

    *watchDeleteClassifiedBlog() {
      yield takeEvery(
        classifiedBlogAction.deleteClassifiedBlog.REQUEST,
        deleteClassifiedBlog
      );
    },

    *watchGetClassifiedBlogs() {
      yield takeEvery(
        classifiedBlogAction.getClassifiedBlogs.REQUEST,
        getClassifiedBlogs
      );
    },

    *watchGetClassifiedBlog() {
      yield takeEvery(
        classifiedBlogAction.getClassifiedBlog.REQUEST,
        getClassifiedBlog
      );
    },

    *watchGetTotalClassifiedBlogs() {
      yield takeEvery(
        classifiedBlogAction.getTotalClassifiedBlogs.REQUEST,
        getTotalClassifiedBlogs
      );
    }
  }
};

const addClassifiedBlog = utilAction.bind(
  classifiedBlogAction.addClassifiedBlog,
  classifiedBlogServices.addClassifiedBlog
);

const deleteClassifiedBlog = utilAction.bind(
  classifiedBlogAction.deleteClassifiedBlog,
  classifiedBlogServices.deleteClassifiedBlog
);

const editClassifiedBlog = utilAction.bind(
  classifiedBlogAction.editClassifiedBlog,
  classifiedBlogServices.editClassifiedBlog
);

const getClassifiedBlogs = utilAction.bind(
  classifiedBlogAction.getClassifiedBlogs,
  classifiedBlogServices.getClassifiedBlogs
);

const getClassifiedBlog = utilAction.bind(
  classifiedBlogAction.getClassifiedBlog,
  classifiedBlogServices.getClassifiedBlog
);

const getTotalClassifiedBlogs = utilAction.bind(
  classifiedBlogAction.getTotalClassifiedBlogs,
  classifiedBlogServices.getTotalClassifiedBlogs
);
