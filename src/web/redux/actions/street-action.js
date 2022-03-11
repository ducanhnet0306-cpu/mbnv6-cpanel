import { action, createRequestTypes, utilAction } from '.';
import { streetServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const streetAction = {
  getStreetsByDistrictId: {
    ...createRequestTypes('STREET_GET_STREET_BY_DISTRICT_ID')
  },

  CLEAN_MESSAGE: 'STREET_CLEAN_MESSAGE',
  cleanMessage: () => action(streetAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = streetAction.saga;
      const items = [saga.watchGetStreetsByDistrictId];

      yield utilAction.watchAll(items);
    },

    *watchGetStreetsByDistrictId() {
      yield takeEvery(
        streetAction.getStreetsByDistrictId.REQUEST,
        getStreetsByDistrictId
      );
    },

    *watchCleanMessage() {
      yield takeEvery(streetAction.CLEAN_MESSAGE, cleanMessage);
    }
  }
};
const getStreetsByDistrictId = utilAction.bind(
  streetAction.getStreetsByDistrictId,
  streetServices.getStreetsByDistrictId
);
