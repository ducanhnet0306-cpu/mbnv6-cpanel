import { takeEvery } from '@redux-saga/core/effects';
import { utilAction } from '.';
import { createRequestTypes, action } from './util-action';
import { cityServices } from 'services';

export const singleCityActions = {
  CLEAN_MESSAGE: 'FUNCTION_CLEAN_MESSAGE',
  IS_ACTIVE: 'FUNCTION_FILTER_IS_ACTIVE'
};

export const cityAction = {
  getCitiesByParentId: { ...createRequestTypes('GET_CITIES_BY_PARENT_ID') },
  getCities: { ...createRequestTypes('GET_CITIES') },
  getCityById: { ...createRequestTypes('GET_CITY_BY_ID') },
  cleanMessage: () => action(singleCityActions.CLEAN_MESSAGE, {}),
  editCityById: { ...createRequestTypes('EDIT_CITY_BY_ID') },
  deleteCityById: { ...createRequestTypes('DELETE_CITY_BY_ID') },
  addDistrict: { ...createRequestTypes('ADD_DISTRICT') },

  saga: {
    *watchAll() {
      const saga = cityAction.saga;
      const items = [
        saga.watchGetCitiesByParentId,
        saga.watchGetCities,
        saga.watchGetCityById,
        saga.watchEditCityById,
        saga.watchDeleteCityById,
        saga.watchaddDistrict
      ];
      yield utilAction.watchAll(items);
    },
    *watchGetCitiesByParentId() {
      yield takeEvery(
        cityAction.getCitiesByParentId.REQUEST,
        getCitiesByParentId
      );
    },
    *watchGetCities() {
      yield takeEvery(cityAction.getCities.REQUEST, getCities);
    },
    *watchGetCityById() {
      yield takeEvery(cityAction.getCityById.REQUEST, getCityById);
    },
    *watchEditCityById() {
      yield takeEvery(cityAction.editCityById.REQUEST, editCityById);
    },
    *watchDeleteCityById() {
      yield takeEvery(cityAction.deleteCityById.REQUEST, deleteCityById);
    },
    *watchaddDistrict() {
      yield takeEvery(cityAction.addDistrict.REQUEST, addDistrict);
    }
  }
};

const getCitiesByParentId = utilAction.bind(
  cityAction.getCitiesByParentId,
  cityServices.getCitiesByParentId
);

const getCities = utilAction.bind(cityAction.getCities, cityServices.getCities);

const getCityById = utilAction.bind(
  cityAction.getCityById,
  cityServices.getCityById
);

const editCityById = utilAction.bind(
  cityAction.editCityById,
  cityServices.editCityById
);

const deleteCityById = utilAction.bind(
  cityAction.deleteCityById,
  cityServices.deleteCityById
);

const addDistrict = utilAction.bind(
  cityAction.addDistrict,
  cityServices.addDistrict
);
