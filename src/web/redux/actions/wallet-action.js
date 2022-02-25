import { createRequestTypes, utilAction } from '.';
import { walletServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const walletAction = {
  getTrantypes: { ...createRequestTypes('GET_TRAN_TYPES') },
  refund: { ...createRequestTypes('POST_TRANS_REFUND') },
  getTrantypesValid: { ...createRequestTypes('GET_TRAN_TYPES_VALID') },

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = walletAction.saga;
      const items = [
        saga.watchGetTrantypes,
        saga.watchRefund,
        saga.watchGetTrantypesValid
      ];

      yield utilAction.watchAll(items);
    },
    *watchGetTrantypes() {
      yield takeEvery(walletAction.getTrantypes.REQUEST, getTrantypes);
    },

    *watchRefund() {
      yield takeEvery(walletAction.refund.REQUEST, refund);
    },

    *watchGetTrantypesValid() {
      yield takeEvery(
        walletAction.getTrantypesValid.REQUEST,
        getTrantypesValid
      );
    }
  }
};

const getTrantypes = utilAction.bind(
  walletAction.getTrantypes,
  walletServices.getTrantypes
);

const refund = utilAction.bind(walletAction.refund, walletServices.refund);

const getTrantypesValid = utilAction.bind(
  walletAction.getTrantypesValid,
  walletServices.getTrantypesValid
);
