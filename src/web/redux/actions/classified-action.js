import { takeEvery } from 'redux-saga/effects';
import { classifiedServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';

export const singleClassifiedActions = {
  CLEAN_MESSAGE: 'FUNCTION_CLEAN_MESSAGE'
};

export const classifiedAction = {
  getById: { ...createRequestTypes('CLASSIFIED_GET_BY_ID') },
  getClassifieds: { ...createRequestTypes('CLASSIFIED_GET_CLASSIFIEDS') },
  getClassifiedByPhoneNumber: {
    ...createRequestTypes('CLASSIFIED_GET_CLASSIFIEDS_BY_PHONE_NUMBER')
  },
  restoreClassified: { ...createRequestTypes('CLASSIFIED_RESTORE_CLASSIFIED') },
  undoClassifieds: { ...createRequestTypes('CLASSIFIED_UNDELETE_ID') },

  cleanMessage: () => action(singleClassifiedActions.CLEAN_MESSAGE, {}),

  SHOW_REPORT: 'CLASSIFIED_SHOW_REPORT',
  showReport: p => action(classifiedAction.SHOW_REPORT, { p }),
  getClassifiedNotExpired: {
    ...createRequestTypes('CLASSIFIED_GET_NOT_EXPIRED')
  },
  transfer: {
    ...createRequestTypes('CLASSIFIED_TRANSFER')
  },

  saga: {
    *watchAll() {
      const saga = classifiedAction.saga;
      const items = [
        saga.watchGetClassifiedNotExpired,
        saga.watchTransfer,
        saga.watchClassifiedByPhoneNumber,
        saga.watchRestoreClassified,
        saga.watchGetClassifieds,
        saga.watchUndoClassifieds
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetClassifiedNotExpired() {
      yield takeEvery(
        classifiedAction.getClassifiedNotExpired.REQUEST,
        getClassifiedNotExpired
      );
    },

    *watchTransfer() {
      yield takeEvery(classifiedAction.transfer.REQUEST, transferClassified);
    },

    *watchClassifiedByPhoneNumber() {
      yield takeEvery(
        classifiedAction.getClassifiedByPhoneNumber.REQUEST,
        getClassifiedByPhoneNumber
      );
    },

    *watchRestoreClassified() {
      yield takeEvery(
        classifiedAction.restoreClassified.REQUEST,
        restoreClassified
      );
    },
    *watchGetClassifieds() {
      yield takeEvery(classifiedAction.getClassifieds.REQUEST, getClassifieds);
    },
    *watchUndoClassifieds() {
      yield takeEvery(
        classifiedAction.undoClassifieds.REQUEST,
        undoClassifieds
      );
    }
  }
};

const getClassifiedNotExpired = utilAction.bind(
  classifiedAction.getClassifiedNotExpired,
  classifiedServices.getClassifiedNotExpired
);
const transferClassified = utilAction.bind(
  classifiedAction.transfer,
  classifiedServices.transfer
);

const getClassifiedByPhoneNumber = utilAction.bind(
  classifiedAction.getClassifiedByPhoneNumber,
  classifiedServices.getClassifiedByPhoneNumber
);

const restoreClassified = utilAction.bind(
  classifiedAction.restoreClassified,
  classifiedServices.restoreClassified
);

const getClassifieds = utilAction.bind(
  classifiedAction.getClassifieds,
  classifiedServices.getClassifieds
);

const undoClassifieds = utilAction.bind(
  classifiedAction.undoClassifieds,
  classifiedServices.undoClassifieds
);
