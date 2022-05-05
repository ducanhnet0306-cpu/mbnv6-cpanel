import { createRequestTypes, utilAction } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { paygateServices } from 'services/paygate-services';
export const paygateAction = {
  getPaygates: { ...createRequestTypes('PAYGATES_GET_PAYGATES') },
  getPaygatesStaffs: { ...createRequestTypes('PAYGATES_GET_PAYGATES_STAFFS') },
  saga: {
    *watchAll() {
      const saga = paygateAction.saga;
      const items = [saga.watchGetPaygates, saga.watchGetPaygatesStaffs];
      yield utilAction.watchAll(items);
    },

    *watchGetPaygates() {
      yield takeEvery(paygateAction.getPaygates.REQUEST, getPaygates);
    },
    *watchGetPaygatesStaffs() {
      yield takeEvery(
        paygateAction.getPaygatesStaffs.REQUEST,
        getPaygatesStaffs
      );
    }
  }
};

const getPaygates = utilAction.bind(
  paygateAction.getPaygates,
  paygateServices.getPaygates
);
const getPaygatesStaffs = utilAction.bind(
  paygateAction.getPaygatesStaffs,
  paygateServices.getPaygatesStaffs
);
