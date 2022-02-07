import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { listingServices } from 'services';

export const wardAction = {
  addWard: { ...createRequestTypes('WARD_ADD') },
  deleteWard: { ...createRequestTypes('WARD_DELETE') },
  editWard: { ...createRequestTypes('WARD_EDIT') },
  getWardById: { ...createRequestTypes('WARD_GET_WARD') },
  getWardsByDistrictId: {
    ...createRequestTypes('WARD_GET_WARDS_BY_DISTRICT_ID')
  },

  CLEAN_MESSAGE: 'WARD_CLEAN_MESSAGE',
  cleanMessage: () => action(wardAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = wardAction.saga;
      const items = [
        saga.watchAddWard,
        saga.watchDeleteWard,
        saga.watchEditWard,
        saga.watchGetWardById,
        saga.watchGetWardsByDistrictId
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddWard() {
      yield takeEvery(wardAction.addWard.REQUEST, addWard);
    },

    *watchDeleteWard() {
      yield takeEvery(wardAction.deleteWard.REQUEST, deleteWard);
    },

    *watchEditWard() {
      yield takeEvery(wardAction.editWard.REQUEST, editWard);
    },

    *watchGetWardById() {
      yield takeEvery(wardAction.getWardById.REQUEST, getWardById);
    },

    *watchGetWardsByDistrictId() {
      yield takeEvery(
        wardAction.getWardsByDistrictId.REQUEST,
        getWardsByDistrictId
      );
    },

    *watchCleanMessage() {
      yield takeEvery(wardAction.CLEAN_MESSAGE, cleanMessage);
    }
  }
};

const addWard = utilAction.bind(wardAction.addWard, listingServices.addWard);
const deleteWard = utilAction.bind(
  wardAction.deleteWard,
  listingServices.deleteWard
);
const editWard = utilAction.bind(wardAction.editWard, listingServices.editWard);
const getWardById = utilAction.bind(
  wardAction.getWardById,
  listingServices.getWardById
);
const getWardsByDistrictId = utilAction.bind(
  wardAction.getWardsByDistrictId,
  listingServices.getWardsByDistrictId
);
