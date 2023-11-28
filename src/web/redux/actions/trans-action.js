import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { transServices } from 'services';

export const transAction = {
  getUserByPhone: { ...createRequestTypes('TRANS_GET_USER') },
  transfer: { ...createRequestTypes('TRANS_TRANSFER') },
  getTransaction: { ...createRequestTypes('TRANS_GET_TRANSACTION') },
  getTransactions: { ...createRequestTypes('TRANS_GET_TRANSACTIONS') },
  getLatestTransaction: {
    ...createRequestTypes('TRANS_GET_LATEST_TRANSACTIONS')
  },
  CLEAR_MESSAGE_GET_TRANSACTIONS: 'CLEAR_MESSAGE_GET_TRANSACTIONS',
  clearMessageGetTransactions: () =>
    action(transAction.CLEAR_MESSAGE_GET_TRANSACTIONS),
  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = transAction.saga;
      const items = [
        saga.watchGetUserByPhone,
        saga.watchTransfer,
        saga.watchGetTransaction,
        saga.watchGetTransactions,
        saga.watchGetLatestTransaction
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetUserByPhone() {
      yield takeEvery(transAction.getUserByPhone.REQUEST, getUserByPhone);
    },

    *watchTransfer() {
      yield takeEvery(transAction.transfer.REQUEST, transfer);
    },

    *watchGetTransaction() {
      yield takeEvery(transAction.getTransaction.REQUEST, getTransaction);
    },

    *watchGetTransactions() {
      yield takeEvery(transAction.getTransactions.REQUEST, getTransactions);
    },

    *watchGetLatestTransaction() {
      yield takeEvery(
        transAction.getLatestTransaction.REQUEST,
        getLatestTransaction
      );
    }
  }
};

const getUserByPhone = utilAction.bind(
  transAction.getUserByPhone,
  transServices.getUserByPhone
);

const transfer = utilAction.bind(transAction.transfer, transServices.transfer);

const getTransaction = utilAction.bind(
  transAction.getTransaction,
  transServices.getTransaction
);

const getTransactions = utilAction.bind(
  transAction.getTransactions,
  transServices.getTransactions
);

const getLatestTransaction = utilAction.bind(
  transAction.getLatestTransaction,
  transServices.getLatestTransaction
);
