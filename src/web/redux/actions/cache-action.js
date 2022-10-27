import { action, createRequestTypes, utilAction } from '.';
import { cacheServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const cacheAction = {
  addCache: { ...createRequestTypes('CACHE_ADD_CACHE') },
  deleteCache: { ...createRequestTypes('CACHE_DELETE_CACHE') },
  editCache: { ...createRequestTypes('CACHE_EDIT_CACHE') },
  getCache: { ...createRequestTypes('CACHE_GET_CACHE') },
  getCaches: { ...createRequestTypes('CACHE_GET_CACHES') },
  getTotalCaches: {
    ...createRequestTypes('CACHE_GET_TOTAL_CACHES')
  },

  CLEAN_MESSAGE: 'CACHE_CLEAN_MESSAGE',
  cleanMessage: () => action(cacheAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = cacheAction.saga;
      const items = [
        saga.watchAddCache,
        saga.watchDeleteCache,
        saga.watchEditCache,
        saga.watchGetCache,
        saga.watchGetCaches,
        saga.watchGetTotalCaches
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddCache() {
      yield takeEvery(cacheAction.addCache.REQUEST, addCache);
    },

    *watchEditCache() {
      yield takeEvery(cacheAction.editCache.REQUEST, editCache);
    },

    *watchDeleteCache() {
      yield takeEvery(cacheAction.deleteCache.REQUEST, deleteCache);
    },

    *watchGetCaches() {
      yield takeEvery(cacheAction.getCaches.REQUEST, getCaches);
    },

    *watchGetCache() {
      yield takeEvery(cacheAction.getCache.REQUEST, getCache);
    },

    *watchGetTotalCaches() {
      yield takeEvery(cacheAction.getTotalCaches.REQUEST, getTotalCaches);
    }
  }
};

const addCache = utilAction.bind(cacheAction.addCache, cacheServices.addCache);

const deleteCache = utilAction.bind(
  cacheAction.deleteCache,
  cacheServices.deleteCache
);

const editCache = utilAction.bind(
  cacheAction.editCache,
  cacheServices.editCache
);

const getCaches = utilAction.bind(
  cacheAction.getCaches,
  cacheServices.getCaches
);

const getCache = utilAction.bind(cacheAction.getCache, cacheServices.getCache);

const getTotalCaches = utilAction.bind(
  cacheAction.getTotalCaches,
  cacheServices.getTotalCaches
);
