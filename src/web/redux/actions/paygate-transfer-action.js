import { takeEvery } from 'redux-saga/effects';
import { paygateTransferServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const paygateTransferAction = {
  CLEAR_ALL_GET_PAYGATE_TRANSFER_SENDS:
    'PAYGATE_TRANSFER_CLEAR_ALL_GET_PAYGATE_TRANSFER_SENDS',
  clearAllGetPaygateTransferSends: () =>
    action(paygateTransferAction.CLEAR_ALL_GET_PAYGATE_TRANSFER_SENDS),
  getPaygateTransferSends: {
    ...createRequestTypes('PAYGATE_TRANSFER_GET_PAYGATE_TRANSFER_SENDS')
  },
  rejectSend: { ...createRequestTypes('PAYGATE_TRANSFER_REJECT_SEND') },

  saga: {
    *watchAll() {
      const saga = paygateTransferAction.saga;
      const items = [saga.watchGetPaygateTransferSends, saga.watchRejectSend];

      yield utilAction.watchAll(items);
    },

    *watchGetPaygateTransferSends() {
      yield takeEvery(
        paygateTransferAction.getPaygateTransferSends.REQUEST,
        getPaygateTransferSends
      );
    },

    *watchRejectSend() {
      yield takeEvery(paygateTransferAction.rejectSend.REQUEST, rejectSend);
    }
  }
};

const getPaygateTransferSends = utilAction.bind(
  paygateTransferAction.getPaygateTransferSends,
  paygateTransferServices.getPaygateTransferSends
);

const rejectSend = utilAction.bind(
  paygateTransferAction.rejectSend,
  paygateTransferServices.rejectSend
);
