import { createRequestTypes, utilAction } from './index';
import { action } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { listingServices } from 'services';

export const cityAction = {
  getCities: { ...createRequestTypes('CITY_GET_CITIES') },

  CLEAN_MESSAGE: 'CITY_CLEAN_MESSAGE',
  cleanMessage: () => action(cityAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = cityAction.saga;
      const items = [saga.watchGetCities];

      yield utilAction.watchAll(items);
    },

    *watchGetCities() {
      yield takeEvery(cityAction.getCities.REQUEST, getCities);
    },

    *watchCleanMessage() {
      yield takeEvery(cityAction.CLEAN_MESSAGE, cleanMessage);
    }
  }
};

const getCities = utilAction.bind(
  cityAction.getCities,
  listingServices.getCities
);
