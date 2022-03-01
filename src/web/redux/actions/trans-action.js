import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { transServices } from 'services';

export const transAction = {
  getUserByPhone: { ...createRequestTypes('TRANS_GET_USER') },
  transfer: { ...createRequestTypes('TRANS_TRANSFER') },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = transAction.saga;
      const items = [saga.watchGetUserByPhone, saga.watchTransfer];

      yield utilAction.watchAll(items);
    },

    *watchGetUserByPhone() {
      yield takeEvery(transAction.getUserByPhone.REQUEST, getUserByPhone);
    },

    *watchTransfer() {
      yield takeEvery(transAction.transfer.REQUEST, transfer);
    }
  }
};

const getUserByPhone = utilAction.bind(
  transAction.getUserByPhone,
  transServices.getUserByPhone
);

const transfer = utilAction.bind(transAction.transfer, transServices.transfer);
