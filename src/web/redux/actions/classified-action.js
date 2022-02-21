import { takeEvery } from 'redux-saga/effects';
import { classifiedServices } from 'services';
import { utilAction } from '.';
import { createRequestTypes } from './util-action';

export const classifiedAction = {
  getById: { ...createRequestTypes('CLASSIFIED_GET_BY_ID') },
  getClassifieds: { ...createRequestTypes('CLASSIFIED_GET_CLASSIFIEDS') },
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
      const items = [saga.watchGetClassifiedNotExpired, saga.watchTransfer];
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
