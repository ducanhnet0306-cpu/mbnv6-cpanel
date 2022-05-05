import { paygateTransfersServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';
import { takeEvery } from 'redux-saga/effects';
export const paygateTransfersAction = {
  getPaygateTransfers: {
    ...createRequestTypes('PAYGATETRANSFERS_GET_PAYGATETRANSFERS')
  },
  updateReceive: { ...createRequestTypes('PAYGATETRANSFERS_UPDATE_RECEIVE') },
  updateReject: { ...createRequestTypes('PAYGATETRANSFERS_UPDATE_REJECT') },

  saga: {
    *watchAll() {
      const saga = paygateTransfersAction.saga;
      const items = [
        saga.watchGetPaygateTransfers,
        saga.watchUpdateReceive,
        saga.watchUpdateReject
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetPaygateTransfers() {
      yield takeEvery(
        paygateTransfersAction.getPaygateTransfers.REQUEST,
        getPaygateTransfers
      );
    },

    *watchUpdateReceive() {
      yield takeEvery(
        paygateTransfersAction.updateReceive.REQUEST,
        updateReceive
      );
    },

    *watchUpdateReject() {
      yield takeEvery(
        paygateTransfersAction.updateReject.REQUEST,
        updateReject
      );
    }
  }
};
const getPaygateTransfers = utilAction.bind(
  paygateTransfersAction.getPaygateTransfers,
  paygateTransfersServices.getPaygateTransfers
);

const updateReceive = utilAction.bind(
  paygateTransfersAction.updateReceive,
  paygateTransfersServices.updateReceive
);

const updateReject = utilAction.bind(
  paygateTransfersAction.updateReject,
  paygateTransfersServices.updateReject
);
