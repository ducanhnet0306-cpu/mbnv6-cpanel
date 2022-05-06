import { createRequestTypes, utilAction } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { paygateServices } from 'services/paygate-services';
export const paygateAction = {
  getPaygates: { ...createRequestTypes('PAYGATES_GET_PAYGATES') },
  saga: {
    *watchAll() {
      const saga = paygateAction.saga;
      const items = [saga.watchGetPaygates];
      yield utilAction.watchAll(items);
    },

    *watchGetPaygates() {
      yield takeEvery(paygateAction.getPaygates.REQUEST, getPaygates);
    }
  }
};

const getPaygates = utilAction.bind(
  paygateAction.getPaygates,
  paygateServices.getPaygates
);
