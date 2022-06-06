import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { newsServices } from 'services';

export const newsAction = {
  getCategoriesConfig: { ...createRequestTypes('NEWS_GET_CATEGORIES_CONFIG') },
  filterNews: { ...createRequestTypes('NEWS_FILTER_NEWS') },
  deleteNews: { ...createRequestTypes('NEWS_DELETE_NEWS') },
  focusesNews: { ...createRequestTypes('NEWS_FOCUSES_NEWS') },

  getNews: { ...createRequestTypes('NEWS_GET_NEWS') },
  updateNews: { ...createRequestTypes('NEWS_UPDATE_NEWS') },
  addNews: { ...createRequestTypes('NEWS_ADD_NEWS') },

  filterNewsFocuses: { ...createRequestTypes('NEWS_FILTER_NEWS_FOCUSES') },
  deleteNewsFocuses: { ...createRequestTypes('NEWS_DELETE_NEWS_FOCUSES') },

  loadNews: { ...createRequestTypes('NEWS_LOAD_NEWS') },

  resetState: { type: 'NEWS_INIT' },

  saga: {
    *watchAll() {
      const saga = newsAction.saga;
      const items = [
        saga.watchGetCategoriesConfig,
        saga.watchFilterNews,
        saga.watchDeleteNews,
        saga.watchFocusesNews,
        saga.watchGetNews,
        saga.watchUpdateNews,
        saga.watchAddNews,
        saga.watchFilterNewsFocuses,
        saga.watchDeleteNewsFocuses,
        saga.watchLoadNews
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetCategoriesConfig() {
      yield takeEvery(
        newsAction.getCategoriesConfig.REQUEST,
        getCategoriesConfig
      );
    },

    *watchFilterNews() {
      yield takeEvery(newsAction.filterNews.REQUEST, filterNews);
    },

    *watchDeleteNews() {
      yield takeEvery(newsAction.deleteNews.REQUEST, deleteNews);
    },

    *watchFocusesNews() {
      yield takeEvery(newsAction.focusesNews.REQUEST, focusesNews);
    },

    *watchGetNews() {
      yield takeEvery(newsAction.getNews.REQUEST, getNews);
    },

    *watchUpdateNews() {
      yield takeEvery(newsAction.updateNews.REQUEST, updateNews);
    },

    *watchAddNews() {
      yield takeEvery(newsAction.addNews.REQUEST, addNews);
    },

    *watchFilterNewsFocuses() {
      yield takeEvery(newsAction.filterNewsFocuses.REQUEST, filterNewsFocuses);
    },

    *watchDeleteNewsFocuses() {
      yield takeEvery(newsAction.deleteNewsFocuses.REQUEST, deleteNewsFocuses);
    },

    *watchLoadNews() {
      yield takeEvery(newsAction.loadNews.REQUEST, loadNews);
    }
  }
};

const getCategoriesConfig = utilAction.bind(
  newsAction.getCategoriesConfig,
  newsServices.getCategoriesConfig
);
const filterNews = utilAction.bind(
  newsAction.filterNews,
  newsServices.filterNews
);
const deleteNews = utilAction.bind(
  newsAction.deleteNews,
  newsServices.deleteNews
);
const focusesNews = utilAction.bind(
  newsAction.focusesNews,
  newsServices.focusesNews
);
const getNews = utilAction.bind(newsAction.getNews, newsServices.getNews);
const updateNews = utilAction.bind(
  newsAction.updateNews,
  newsServices.updateNews
);

const addNews = utilAction.bind(newsAction.addNews, newsServices.addNews);

const filterNewsFocuses = utilAction.bind(
  newsAction.filterNewsFocuses,
  newsServices.filterNewsFocuses
);
const deleteNewsFocuses = utilAction.bind(
  newsAction.deleteNewsFocuses,
  newsServices.deleteNewsFocuses
);

const loadNews = utilAction.bind(newsAction.loadNews, newsServices.loadNews);
