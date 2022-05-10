import { takeEvery } from 'redux-saga/effects';
import { seoTypeServices } from 'services';
import { createRequestTypes, utilAction } from './util-action';

export const seoTypeAction = {
  getSeoTypes: { ...createRequestTypes('SEO_TYPES_GET_SEO_TYPES') },

  saga: {
    *watchAll() {
      const saga = seoTypeAction.saga;
      const items = [saga.watchGetSeoTypes];

      yield utilAction.watchAll(items);
    },

    *watchGetSeoTypes() {
      yield takeEvery(seoTypeAction.getSeoTypes.REQUEST, getSeoTypes);
    }
  }
};

const getSeoTypes = utilAction.bind(
  seoTypeAction.getSeoTypes,
  seoTypeServices.getServiceTypes
);
