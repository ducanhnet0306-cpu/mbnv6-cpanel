import { takeEvery } from '@redux-saga/core/effects';
import { utilAction, createRequestTypes, action } from '.';
import { cityServices } from 'services';

export const singleCityActions = {
  CLEAN_MESSAGE: 'FUNCTION_CLEAN_MESSAGE',
  IS_ACTIVE: 'FUNCTION_FILTER_IS_ACTIVE'
};

export const cityAction = {
  getDistrictByParentId: { ...createRequestTypes('GET_DISTRICT_BY_PARENT_ID') },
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
        saga.watchGetDistrictByParentId,
        saga.watchGetCities,
        saga.watchGetCityById,
        saga.watchEditCityById,
        saga.watchDeleteCityById,
        saga.watchAddDistrict
      ];
      yield utilAction.watchAll(items);
    },
    *watchGetDistrictByParentId() {
      yield takeEvery(
        cityAction.getDistrictByParentId.REQUEST,
        getDistrictByParentId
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
    *watchAddDistrict() {
      yield takeEvery(cityAction.addDistrict.REQUEST, addDistrict);
    }
  }
};

const getDistrictByParentId = utilAction.bind(
  cityAction.getDistrictByParentId,
  cityServices.getDistrictByParentId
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
