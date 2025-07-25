import { action, createRequestTypes, utilAction } from '.';
import { wardServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

const PREFIX = 'WARD_';
export const wardAction = {
  addWard: { ...createRequestTypes('WARD_ADD_WARD') },
  deleteWard: { ...createRequestTypes('WARD_DELETE_WARD') },
  editWard: { ...createRequestTypes('WARD_EDIT_WARD') },
  getWard: { ...createRequestTypes('WARD_GET_WARD') },
  getWardsByDistrictId: {
    ...createRequestTypes('WARD_GET_WARDS_BY_DISTRICT_ID')
  },
  getMigrateWards: { ...createRequestTypes('WARD_GET_MIGRATE_WARDS') },
  CLEAN_MESSAGE: 'WARD_CLEAN_MESSAGE',
  cleanMessage: () => action(wardAction.CLEAN_MESSAGE, {}),
  CLEAR_ALL_MODIFY_WARD: 'WARD_CLEAR_ALL_MODIFY_WARD',
  clearAllModifyWard: () => action(wardAction.CLEAR_ALL_MODIFY_WARD),
  CLEAR_ALL_MAPPING_WARD_MERGES: 'WARD_CLEAR_ALL_MAPPING_WARD_MERGES',
  clearAllMappingWardMerges: () =>
    action(wardAction.CLEAR_ALL_MAPPING_WARD_MERGES),
  getMigrateWardById: {
    ...createRequestTypes('WARD_GET_MIGRATE_WARD_BY_ID')
  },
  getWardMerges: {
    ...createRequestTypes('WARD_GET_WARD_MERGES')
  },
  getTotalWardMerges: {
    ...createRequestTypes('WARD_GET_TOTAL_WARD_MERGES')
  },
  mappingWardMerges: {
    ...createRequestTypes('WARD_MAPPING_WARD_MERGES')
  },
  updateMigrateWardCompleted: {
    ...createRequestTypes('WARD_UPDATE_MIGRATE_WARD_COMPLETED')
  },
  CLEAR_UPDATE_MIGRATE_WARD_COMPLETED:
    PREFIX + 'CLEAR_UPDATE_MIGRATE_WARD_COMPLETED',
  clearUpdateMigrateWardCompleted: () =>
    action(wardAction.CLEAR_UPDATE_MIGRATE_WARD_COMPLETED),

  CLEAR_GET_LIST: PREFIX + 'CLEAR_GET_LIST',
  clearGetList: () => action(wardAction.CLEAR_GET_LIST),

  CLEAR_GET_MIGRATE_WARD: PREFIX + 'CLEAR_GET_MIGRATE_WARD',
  clearGetMigrateWard: () => action(wardAction.CLEAR_GET_MIGRATE_WARD),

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
        saga.watchGetMigrateWards,
        saga.watchGetMigrateWardById,
        saga.watchGetWardMerges,
        saga.watchGetTotalWardMerges,
        saga.watchMappingWardMerges,
        saga.watchUpdateMigrateWardCompleted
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

    *watchGetMigrateWards() {
      yield takeEvery(wardAction.getMigrateWards.REQUEST, getMigrateWards);
    },

    *watchCleanMessage() {
      yield takeEvery(wardAction.CLEAN_MESSAGE, cleanMessage);
    },

    *watchGetMigrateWardById() {
      yield takeEvery(
        wardAction.getMigrateWardById.REQUEST,
        getMigrateWardById
      );
    },

    *watchGetWardMerges() {
      yield takeEvery(wardAction.getWardMerges.REQUEST, getWardMerges);
    },

    *watchGetTotalWardMerges() {
      yield takeEvery(
        wardAction.getTotalWardMerges.REQUEST,
        getTotalWardMerges
      );
    },

    *watchMappingWardMerges() {
      yield takeEvery(wardAction.mappingWardMerges.REQUEST, mappingWardMerges);
    },

    *watchUpdateMigrateWardCompleted() {
      yield takeEvery(
        wardAction.updateMigrateWardCompleted.REQUEST,
        updateMigrateWardCompleted
      );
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

const getMigrateWards = utilAction.bind(
  wardAction.getMigrateWards,
  wardServices.getMigrateWards
);

const getMigrateWardById = utilAction.bind(
  wardAction.getMigrateWardById,
  wardServices.getMigrateWardById
);

const getWardMerges = utilAction.bind(
  wardAction.getWardMerges,
  wardServices.getWardMerges
);

const getTotalWardMerges = utilAction.bind(
  wardAction.getTotalWardMerges,
  wardServices.getTotalWardMerges
);

const mappingWardMerges = utilAction.bind(
  wardAction.mappingWardMerges,
  wardServices.mappingWardMerges
);

const updateMigrateWardCompleted = utilAction.bind(
  wardAction.updateMigrateWardCompleted,
  wardServices.updateMigrateWardCompleted
);
