import { takeEvery } from 'redux-saga/effects';
import { cacheCDNServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const cacheCDNAction = {
  deleteCacheCDN: { ...createRequestTypes('CACHE_CDN_DELETE') },
  CLEAN_MESSAGE: 'CACHE_CDN_CLEAN_MESSAGE',
  cleanMessage: () => action(cacheCDNAction.CLEAN_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = cacheCDNAction.saga;
      const items = [saga.watchDeleteCacheCDN];
      yield utilAction.watchAll(items);
    },
    *watchDeleteCacheCDN() {
      yield takeEvery(cacheCDNAction.deleteCacheCDN.REQUEST, deleteCacheCDN);
    }
  }
};

const deleteCacheCDN = utilAction.bind(
  cacheCDNAction.deleteCacheCDN,
  cacheCDNServices.deleteCacheCDN
);
