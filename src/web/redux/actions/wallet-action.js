import { createRequestTypes, utilAction, action } from '.';
import { walletServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const walletAction = {
  resetState: { type: 'WALLET_INIT' },
  setStep: {
    type: 'WALLET_TRANS_REFUND_SET_STEP',
    run: p => ({ p, type: walletAction.setStep.type })
  },
  refund: { ...createRequestTypes('TRANS_REFUND') },
  getTrantypesValid: { ...createRequestTypes('TRANS_GET_TRAN_TYPES_VALID') },
  CLEAR_REQUEST_TRAN_TYPE_VALID_MESSAGE:
    'TRANS_CLEAR_REQUEST_TRAN_TYPE_VALID_MESSAGE',
  clearRequestTrantypesValidMessage: () =>
    action(walletAction.CLEAR_REQUEST_TRAN_TYPE_VALID_MESSAGE),
  CLEAR_REQUEST_TRAN_REFUND_MESSAGE: 'TRANS_CLEAR_REQUEST_TRAN_REFUND_MESSAGE',
  clearRequestRefundMessage: () =>
    action(walletAction.CLEAR_REQUEST_TRAN_REFUND_MESSAGE),

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = walletAction.saga;
      const items = [saga.watchRefund, saga.watchGetTrantypesValid];

      yield utilAction.watchAll(items);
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

const refund = utilAction.bind(walletAction.refund, walletServices.refund);

const getTrantypesValid = utilAction.bind(
  walletAction.getTrantypesValid,
  walletServices.getTrantypesValid
);
