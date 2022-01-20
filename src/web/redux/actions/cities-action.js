import { takeEvery } from '@redux-saga/core/effects';
import { utilAction } from '.';
import { createRequestTypes, action } from './util-action';
import { cityServices } from 'services/cities-services';

export const singleCitytActions = {
  CLEAN_MESSAGE: 'City_CLEAN_MESSAGE',
  IS_ACTIVE: 'City_FILTER_IS_ACTIVE'
};

export const cityAction = {
  addCity: { ...createRequestTypes('CITY_ADD') },
  getCities: { ...createRequestTypes('GET_CITIES') },
  cleanMessage: () => action(singleCitytActions.CLEAN_MESSAGE, {}),
  deleteCity: { ...createRequestTypes('DELETE_CITY') },
  updateCity: { ...createRequestTypes('UPDATE_CITY') },
  getCityById: { ...createRequestTypes('GETE_CITY_BY_ID') },

  saga: {
    *watchAll() {
      const saga = cityAction.saga;
      const items = [
        saga.watchAddCity,
        saga.watchGetCities,
        saga.watchDeleteCity,
        saga.watchUpdateCity,
        saga.watchGetCityById
      ];
      yield utilAction.watchAll(items);
    },
    *watchAddCity() {
      yield takeEvery(cityAction.addCity.REQUEST, addCity);
    },
    *watchGetCities() {
      yield takeEvery(cityAction.getCities.REQUEST, getCities);
    },
    *watchDeleteCity() {
      yield takeEvery(cityAction.deleteCity.REQUEST, deleteCity);
    },
    *watchUpdateCity() {
      yield takeEvery(cityAction.updateCity.REQUEST, updateCity);
    },
    *watchGetCityById() {
      yield takeEvery(cityAction.getCityById.REQUEST, getCityById);
    }
  }
};

const addCity = utilAction.bind(cityAction.addCity, cityServices.addCity);

const getCities = utilAction.bind(cityAction.getCities, cityServices.getCities);

const deleteCity = utilAction.bind(
  cityAction.deleteCity,
  cityServices.deleteCity
);

const updateCity = utilAction.bind(
  cityAction.updateCity,
  cityServices.updateCity
);

const getCityById = utilAction.bind(
  cityAction.getCityById,
  cityServices.getCityById
);
