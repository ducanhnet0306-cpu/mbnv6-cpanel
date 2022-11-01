import { action, createRequestTypes, utilAction } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { walletPaygateServices } from 'services';

export const walletPaygateAction = {
  CLEAR_MESSAGE: 'WALLET_PAYGATES_CLEAR_MESSAGE',
  CLEAR_TOTAL_DEBT: 'WALLET_PAYGATES_CLEAR_TOTAL_DEBT',
  clearTotalDebt: () => action(walletPaygateAction.CLEAR_TOTAL_DEBT, {}),
  calculateTotalDebt: {
    ...createRequestTypes('WALLET_PAYGATES_CALCULATE_TOTAL_DEBT')
  },
  clearMessage: () => action(walletPaygateAction.CLEAR_MESSAGE, {}),
  getPaygatesStaffs: {
    ...createRequestTypes('WALLET_PAYGATES_GET_PAYGATES_STAFFS')
  },
  getAllPaygates: { ...createRequestTypes('WALLET_PAYGATES_GET_ALL') },

  saga: {
    *watchAll() {
      const saga = walletPaygateAction.saga;

      const items = [
        saga.watchCalculateTotalDebt,
        saga.watchGetPaygatesStaffs,
        saga.watchGetAllPaygates
      ];

      yield utilAction.watchAll(items);
    },

    *watchCalculateTotalDebt() {
      yield takeEvery(
        walletPaygateAction.calculateTotalDebt.REQUEST,
        calculateTotalDebt
      );
    },

    *watchGetPaygatesStaffs() {
      yield takeEvery(
        walletPaygateAction.getPaygatesStaffs.REQUEST,
        getPaygatesStaffs
      );
    },

    *watchGetAllPaygates() {
      yield takeEvery(
        walletPaygateAction.getAllPaygates.REQUEST,
        getAllPaygates
      );
    }
  }
};

const getPaygatesStaffs = utilAction.bind(
  walletPaygateAction.getPaygatesStaffs,
  walletPaygateServices.getPaygatesStaffs
);

const calculateTotalDebt = utilAction.bind(
  walletPaygateAction.calculateTotalDebt,
  walletPaygateServices.calculateTotalDebt
);

const getAllPaygates = utilAction.bind(
  walletPaygateAction.getAllPaygates,
  walletPaygateServices.getAllPaygates
);
