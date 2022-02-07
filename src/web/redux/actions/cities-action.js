import { takeEvery } from '@redux-saga/core/effects';
import { utilAction, createRequestTypes, action } from '.';
import { cityServices } from 'services/cities-services';
import { cityServices } from 'services';

export const singleCitytActions = {
  CLEAN_MESSAGE: 'City_CLEAN_MESSAGE',
  IS_ACTIVE: 'City_FILTER_IS_ACTIVE'
};

export const cityAction = {
  getDistrictByParentId: { ...createRequestTypes('GET_DISTRICT_BY_PARENT_ID') },
  getCities: { ...createRequestTypes('GET_CITIES') },
  getCityById: { ...createRequestTypes('GET_CITY_BY_ID') },
  cleanMessage: () => action(singleCityActions.CLEAN_MESSAGE, {}),
  editCityById: { ...createRequestTypes('EDIT_CITY_BY_ID') },
  deleteCityById: { ...createRequestTypes('DELETE_CITY_BY_ID') },
  addDistrict: { ...createRequestTypes('ADD_DISTRICT') },
  addCity: { ...createRequestTypes('CITY_ADD') },
  getCities: { ...createRequestTypes('GET_CITIES') },
  deleteCity: { ...createRequestTypes('DELETE_CITY') },
  updateCity: { ...createRequestTypes('UPDATE_CITY') },
  getCityById: { ...createRequestTypes('GET_CITY_BY_ID') },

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
