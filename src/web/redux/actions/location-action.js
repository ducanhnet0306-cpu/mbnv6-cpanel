import { action, createRequestTypes, utilAction } from '.';
import { locationService } from 'services';
import { takeEvery } from 'redux-saga/effects';

const PREFIX = 'LOCATION_';

export const locationAction = {
  getSites: { ...createRequestTypes(PREFIX + 'GET_SITE') },
  getLocationTypes: { ...createRequestTypes(PREFIX + 'GET_LOCATION_TYPES') },
  getLocationsToMapping: {
    ...createRequestTypes(PREFIX + 'GET_LOCATIONS_TO_MAPPING')
  },
  getLocations: { ...createRequestTypes(PREFIX + 'GET_LOCATIONS') },
  getLocation: { ...createRequestTypes(PREFIX + 'GET_LOCATION') },
  mappingLocation: { ...createRequestTypes(PREFIX + 'MAPPING_LOCATION') },

  RESET_STATE: PREFIX + 'RESET_STATE',
  resetState: () => action(locationAction.RESET_STATE),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = locationAction.saga;
      const items = [
        saga.watchGetSites,
        saga.watchGetLocationTypes,
        saga.watchGetLocationsToMapping,
        saga.watchGetLocations,
        saga.watchGetLocation,
        saga.watchMappingLocation
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetSites() {
      yield takeEvery(locationAction.getSites.REQUEST, getSites);
    },

    *watchGetLocationTypes() {
      yield takeEvery(
        locationAction.getLocationTypes.REQUEST,
        getLocationTypes
      );
    },

    *watchGetLocationsToMapping() {
      yield takeEvery(
        locationAction.getLocationsToMapping.REQUEST,
        getLocationsToMapping
      );
    },

    *watchGetLocations() {
      yield takeEvery(locationAction.getLocations.REQUEST, getLocations);
    },

    *watchGetLocation() {
      yield takeEvery(locationAction.getLocation.REQUEST, getLocation);
    },

    *watchMappingLocation() {
      yield takeEvery(locationAction.mappingLocation.REQUEST, mappingLocation);
    }
  }
};

const getSites = utilAction.bind(
  locationAction.getSites,
  locationService.getSites
);

const getLocationTypes = utilAction.bind(
  locationAction.getLocationTypes,
  locationService.getLocationTypes
);

const getLocationsToMapping = utilAction.bind(
  locationAction.getLocationsToMapping,
  locationService.getLocationsToMapping
);

const getLocations = utilAction.bind(
  locationAction.getLocations,
  locationService.getLocations
);

const getLocation = utilAction.bind(
  locationAction.getLocation,
  locationService.getLocation
);

const mappingLocation = utilAction.bind(
  locationAction.mappingLocation,
  locationService.mappingLocation
);
