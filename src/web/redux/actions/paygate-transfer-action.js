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
  CLEAR_MESSAGE: 'PAYGATE_TRANFERS_CLEAR_MESSAGE',

  getPaygateTransfers: {
    ...createRequestTypes('PAYGATETRANSFERS_GET_PAYGATETRANSFERS')
  },
  updateReceive: { ...createRequestTypes('PAYGATETRANSFERS_UPDATE_RECEIVE') },
  updateReject: { ...createRequestTypes('PAYGATETRANSFERS_UPDATE_REJECT') },

  receiveInfo: {
    ...createRequestTypes('PAYGATE_TRANFERS_RECEIVE_INFO')
  },

  addPaygateTranfer: {
    ...createRequestTypes('PAYGATE_TRANFERS_ADD_PAYGATE_TRANFERS')
  },
  clearMessage: () => action(paygateTransferAction.CLEAR_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = paygateTransferAction.saga;
      const items = [
        saga.watchGetPaygateTransferSends,
        saga.watchRejectSend,
        saga.watchGetPaygateTransfers,
        saga.watchUpdateReceive,
        saga.watchUpdateReject,
        saga.watchAddPaygateTranfers,
        saga.watchReceiveInfo
      ];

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
    },
    *watchGetPaygateTransfers() {
      yield takeEvery(
        paygateTransferAction.getPaygateTransfers.REQUEST,
        getPaygateTransfers
      );
    },

    *watchUpdateReceive() {
      yield takeEvery(
        paygateTransferAction.updateReceive.REQUEST,
        updateReceive
      );
    },

    *watchUpdateReject() {
      yield takeEvery(paygateTransferAction.updateReject.REQUEST, updateReject);
    },

    *watchReceiveInfo() {
      yield takeEvery(paygateTransferAction.receiveInfo.REQUEST, receiveInfo);
    },

    *watchAddPaygateTranfers() {
      yield takeEvery(
        paygateTransferAction.addPaygateTranfer.REQUEST,
        addPaygateTranfer
      );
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

const getPaygateTransfers = utilAction.bind(
  paygateTransferAction.getPaygateTransfers,
  paygateTransferServices.getPaygateTransfers
);

const updateReceive = utilAction.bind(
  paygateTransferAction.updateReceive,
  paygateTransferServices.updateReceive
);

const updateReject = utilAction.bind(
  paygateTransferAction.updateReject,
  paygateTransferServices.updateReject
);

const receiveInfo = utilAction.bind(
  paygateTransferAction.receiveInfo,
  paygateTransferServices.receiveInfo
);

const addPaygateTranfer = utilAction.bind(
  paygateTransferAction.addPaygateTranfer,
  paygateTransferServices.addPaygateTranfer
);
