import { createRequestTypes, utilAction } from './index';
import { action } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { listingServices } from 'services';

export const districtAction = {
  getDistricts: { ...createRequestTypes('DISTRICT_GET_DISTRICTS') },

  CLEAN_MESSAGE: 'DISTRICT_CLEAN_MESSAGE',
  cleanMessage: () => action(districtAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = districtAction.saga;
      const items = [saga.watchGetDistricts];

      yield utilAction.watchAll(items);
    },

    *watchGetDistricts() {
      yield takeEvery(districtAction.getDistricts.REQUEST, getDistricts);
    },

    *watchCleanMessage() {
      yield takeEvery(districtAction.CLEAN_MESSAGE, cleanMessage);
    }
  }
};

const getDistricts = utilAction.bind(
  districtAction.getDistricts,
  listingServices.getCities
);
