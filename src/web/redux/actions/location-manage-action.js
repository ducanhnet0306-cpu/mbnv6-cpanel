import { action, createRequestTypes, utilAction } from '.';
import { locationManageServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

const PREFIX = 'LOCATION_MANAGE_';

export const locationManageAction = {
  getLocations: { ...createRequestTypes(PREFIX + 'GET_LOCATIONS') },
  getTotalLocations: { ...createRequestTypes(PREFIX + 'GET_TOTAL_LOCATIONS') },
  getLocationsByDistrictId: {
    ...createRequestTypes(PREFIX + 'GET_LOCATION_BY_DISTRICT_ID')
  },
  buildUrl: { ...createRequestTypes(PREFIX + 'BUILD_URL') },

  CLEAN_MESSAGE: PREFIX + 'CLEAN_MESSAGE',
  cleanMessage: () => action(locationManageAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = locationManageAction.saga;
      const items = [
        saga.watchGetLocations,
        saga.watchGetTotalLocations,
        saga.watchGetLocationsByDistrictId,
        saga.watchBuildUrl
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetLocations() {
      yield takeEvery(locationManageAction.getLocations.REQUEST, getLocations);
    },

    *watchGetTotalLocations() {
      yield takeEvery(
        locationManageAction.getTotalLocations.REQUEST,
        getTotalLocations
      );
    },

    *watchGetLocationsByDistrictId() {
      yield takeEvery(
        locationManageAction.getLocationsByDistrictId.REQUEST,
        getLocationsByDistrictId
      );
    },

    *watchBuildUrl() {
      yield takeEvery(locationManageAction.buildUrl.REQUEST, buildUrl);
    }
  }
};

const getLocations = utilAction.bind(
  locationManageAction.getLocations,
  locationManageServices.getLocations
);

const getTotalLocations = utilAction.bind(
  locationManageAction.getTotalLocations,
  locationManageServices.getTotalLocations
);

const getLocationsByDistrictId = utilAction.bind(
  locationManageAction.getLocationsByDistrictId,
  locationManageServices.getLocationsByDistrictId
);

const buildUrl = utilAction.bind(
  locationManageAction.buildUrl,
  locationManageServices.buildUrl
);
