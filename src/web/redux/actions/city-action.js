import { action, createRequestTypes, utilAction } from '.';
import { cityServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const cityAction = {
  addCity: { ...createRequestTypes('CITY_ADD_CITY') },
  addDistrict: { ...createRequestTypes('DISTRICT_ADD_DISTRICT') },
  deleteCity: { ...createRequestTypes('CITY_DELETE_CITY') },
  editCity: { ...createRequestTypes('CITY_EDIT_CITY') },
  getCity: { ...createRequestTypes('CITY_GET_CITY') },
  getCities: { ...createRequestTypes('CITY_GET_CITIES') },
  getCitiesV2: { ...createRequestTypes('CITY_GET_CITIES_V2') },
  getDistrictsByCityId: {
    ...createRequestTypes('DISTRICT_GET_DISTRICTS_BY_CITY_ID')
  },

  CLEAN_MESSAGE: 'CITY_CLEAN_MESSAGE',
  cleanMessage: () => action(cityAction.CLEAN_MESSAGE, {}),
  getCitiesConfig: {
    ...createRequestTypes('CITY_GET_CITIES_CONFIG')
  },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = cityAction.saga;
      const items = [
        saga.watchAddCity,
        saga.watchAddDistrict,
        saga.watchDeleteCity,
        saga.watchEditCity,
        saga.watchGetCity,
        saga.watchGetCities,
        saga.watchGetDistrictsByCityId,
        saga.watchGetCitiesConfig,
        saga.watchGetCitiesV2
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddCity() {
      yield takeEvery(cityAction.addCity.REQUEST, addCity);
    },

    *watchAddDistrict() {
      yield takeEvery(cityAction.addDistrict.REQUEST, addDistrict);
    },

    *watchDeleteCity() {
      yield takeEvery(cityAction.deleteCity.REQUEST, deleteCity);
    },

    *watchEditCity() {
      yield takeEvery(cityAction.editCity.REQUEST, editCity);
    },

    *watchGetCity() {
      yield takeEvery(cityAction.getCity.REQUEST, getCity);
    },

    *watchGetCities() {
      yield takeEvery(cityAction.getCities.REQUEST, getCities);
    },

    *watchGetDistrictsByCityId() {
      yield takeEvery(
        cityAction.getDistrictsByCityId.REQUEST,
        getDistrictsByCityId
      );
    },

    *watchCleanMessage() {
      yield takeEvery(cityAction.CLEAN_MESSAGE, cleanMessage);
    },

    *watchGetCitiesConfig() {
      yield takeEvery(cityAction.getCitiesConfig.REQUEST, getCitiesConfig);
    },

    *watchGetCitiesV2() {
      yield takeEvery(cityAction.getCitiesV2.REQUEST, getCitiesV2);
    }
  }
};

const addCity = utilAction.bind(cityAction.addCity, cityServices.addCity);

const addDistrict = utilAction.bind(
  cityAction.addDistrict,
  cityServices.addDistrict
);

const deleteCity = utilAction.bind(
  cityAction.deleteCity,
  cityServices.deleteCity
);

const editCity = utilAction.bind(cityAction.editCity, cityServices.editCity);

const getCity = utilAction.bind(cityAction.getCity, cityServices.getCity);

const getCities = utilAction.bind(cityAction.getCities, cityServices.getCities);

const getDistrictsByCityId = utilAction.bind(
  cityAction.getDistrictsByCityId,
  cityServices.getDistrictsByCityId
);

const getCitiesConfig = utilAction.bind(
  cityAction.getCitiesConfig,
  cityServices.getCitiesConfig
);

const getCitiesV2 = utilAction.bind(
  cityAction.getCitiesV2,
  cityServices.getCitiesV2
);
