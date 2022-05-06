import { takeEvery } from 'redux-saga/effects';
import { walletPaygateServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const walletPaygateAction = {
  getPaygatesStaffs: { ...createRequestTypes('PAYGATES_GET_PAYGATES_STAFFS') },
  saga: {
    *watchAll() {
      const saga = walletPaygateAction.saga;
      const items = [saga.watchGetPaygatesStaffs];
      yield utilAction.watchAll(items);
    },
    *watchGetPaygatesStaffs() {
      yield takeEvery(
        walletPaygateAction.getPaygatesStaffs.REQUEST,
        getPaygatesStaffs
      );
    }
  }
};

const getPaygatesStaffs = utilAction.bind(
  walletPaygateAction.getPaygatesStaffs,
  walletPaygateServices.getPaygatesStaffs
);
