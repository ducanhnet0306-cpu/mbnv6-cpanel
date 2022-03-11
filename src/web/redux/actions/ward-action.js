import { action, createRequestTypes, utilAction } from '.';
import { wardServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const wardAction = {
  addWard: { ...createRequestTypes('WARD_ADD_WARD') },
  deleteWard: { ...createRequestTypes('WARD_DELETE_WARD') },
  editWard: { ...createRequestTypes('WARD_EDIT_WARD') },
  getWard: { ...createRequestTypes('WARD_GET_WARD') },
  getWardsByDistrictId: {
    ...createRequestTypes('WARD_GET_WARDS_BY_DISTRICT_ID')
  },
  getWardById: {
    ...createRequestTypes('WARD_GET_WARD_BY_ID')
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
        saga.watchGetWard,
        saga.watchGetWardsByDistrictId,
        saga.watchGetWardById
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

    *watchGetWard() {
      yield takeEvery(wardAction.getWard.REQUEST, getWard);
    },

    *watchGetWardsByDistrictId() {
      yield takeEvery(
        wardAction.getWardsByDistrictId.REQUEST,
        getWardsByDistrictId
      );
    },

    *watchGetWardById() {
      yield takeEvery(wardAction.getWardById.REQUEST, getWardById);
    },

    *watchCleanMessage() {
      yield takeEvery(wardAction.CLEAN_MESSAGE, cleanMessage);
    }
  }
};

const addWard = utilAction.bind(wardAction.addWard, wardServices.addWard);

const deleteWard = utilAction.bind(
  wardAction.deleteWard,
  wardServices.deleteWard
);

const editWard = utilAction.bind(wardAction.editWard, wardServices.editWard);

const getWard = utilAction.bind(wardAction.getWard, wardServices.getWard);

const getWardsByDistrictId = utilAction.bind(
  wardAction.getWardsByDistrictId,
  wardServices.getWardsByDistrictId
);

const getWardById = utilAction.bind(
  wardAction.getWardById,
  wardServices.getWardById
);
