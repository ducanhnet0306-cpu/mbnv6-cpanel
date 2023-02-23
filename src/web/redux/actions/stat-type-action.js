import { action, createRequestTypes, utilAction } from '.';
import { statTypeServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const statTypeAction = {
  addStatType: { ...createRequestTypes('ADD_STAT_TYPE') },
  deleteStatType: { ...createRequestTypes('DELETE_STAT_TYPE') },
  editStatType: { ...createRequestTypes('EDIT_STAT_TYPE') },
  getStatType: { ...createRequestTypes('GET_STAT_TYPE') },
  getStatTypes: { ...createRequestTypes('GET_STAT_TYPES') },

  CLEAN_MESSAGE: 'STAT_TYPE_CLEAN_MESSAGE',
  cleanMessage: () => action(statTypeAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = statTypeAction.saga;
      const items = [
        saga.watchAddStatType,
        saga.watchDeleteStatType,
        saga.watchEditStatType,
        saga.watchGetStatType,
        saga.watchGetStatTypes
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddStatType() {
      yield takeEvery(statTypeAction.addStatType.REQUEST, addStatType);
    },

    *watchEditStatType() {
      yield takeEvery(statTypeAction.editStatType.REQUEST, editStatType);
    },

    *watchDeleteStatType() {
      yield takeEvery(statTypeAction.deleteStatType.REQUEST, deleteStatType);
    },

    *watchGetStatTypes() {
      yield takeEvery(statTypeAction.getStatTypes.REQUEST, getStatTypes);
    },

    *watchGetStatType() {
      yield takeEvery(statTypeAction.getStatType.REQUEST, getStatType);
    }
  }
};

const addStatType = utilAction.bind(
  statTypeAction.addStatType,
  statTypeServices.addStatType
);

const deleteStatType = utilAction.bind(
  statTypeAction.deleteStatType,
  statTypeServices.deleteStatType
);

const editStatType = utilAction.bind(
  statTypeAction.editStatType,
  statTypeServices.editStatType
);

const getStatTypes = utilAction.bind(
  statTypeAction.getStatTypes,
  statTypeServices.getStatTypes
);

const getStatType = utilAction.bind(
  statTypeAction.getStatType,
  statTypeServices.getStatType
);
