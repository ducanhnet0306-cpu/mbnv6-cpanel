import { createRequestTypes, utilAction } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { paygateServices } from 'services/paygate-services';

export const paygateAction = {
  getPaygates: { ...createRequestTypes('PAYGATES_GET_PAYGATES') },

  addWalletPaygate: { ...createRequestTypes('PAYGATES_ADD_WALLET_PAYGATE') },
  deleteWalletPaygate: {
    ...createRequestTypes('PAYGATES_DELETE_WALLET_PAYGATE')
  },
  editWalletPaygate: { ...createRequestTypes('PAYGATES_EDIT_WALLET_PAYGATE') },
  getWalletPaygates: { ...createRequestTypes('PAYGATES_GET_WALLET_PAYGATES') },
  getWalletPaygate: { ...createRequestTypes('PAYGATES_GET_WALLET_PAYGATE') },
  getWalletStaff: { ...createRequestTypes('PAYGATES_GET_WALLET_STAFF') },
  setDisplayWalletPaygate: {
    ...createRequestTypes('PAYGATES_SET_DISPLAY_WALLET_PAYGATE')
  },

  saga: {
    *watchAll() {
      const saga = paygateAction.saga;
      const items = [
        saga.watchGetPaygates,

        saga.watchAddWalletPaygate,
        saga.watchDeleteWalletPaygate,
        saga.watchEditWalletPaygate,
        saga.watchGetWalletPaygates,
        saga.watchGetWalletPaygate,
        saga.watchGetWalletStaff,
        saga.watchSetDisplayWalletPaygate
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetPaygates() {
      yield takeEvery(paygateAction.getPaygates.REQUEST, getPaygates);
    },

    *watchAddWalletPaygate() {
      yield takeEvery(paygateAction.addWalletPaygate.REQUEST, addWalletPaygate);
    },

    *watchDeleteWalletPaygate() {
      yield takeEvery(
        paygateAction.deleteWalletPaygate.REQUEST,
        deleteWalletPaygate
      );
    },

    *watchEditWalletPaygate() {
      yield takeEvery(
        paygateAction.editWalletPaygate.REQUEST,
        editWalletPaygate
      );
    },

    *watchGetWalletPaygates() {
      yield takeEvery(
        paygateAction.getWalletPaygates.REQUEST,
        getWalletPaygates
      );
    },

    *watchGetWalletPaygate() {
      yield takeEvery(paygateAction.getWalletPaygate.REQUEST, getWalletPaygate);
    },

    *watchGetWalletStaff() {
      yield takeEvery(paygateAction.getWalletStaff.REQUEST, getWalletStaff);
    },

    *watchSetDisplayWalletPaygate() {
      yield takeEvery(
        paygateAction.setDisplayWalletPaygate.REQUEST,
        setDisplayWalletPaygate
      );
    }
  }
};

const getPaygates = utilAction.bind(
  paygateAction.getPaygates,
  paygateServices.getPaygates
);

const addWalletPaygate = utilAction.bind(
  paygateAction.addWalletPaygate,
  paygateServices.addWalletPaygate
);

const deleteWalletPaygate = utilAction.bind(
  paygateAction.deleteWalletPaygate,
  paygateServices.deleteWalletPaygate
);

const editWalletPaygate = utilAction.bind(
  paygateAction.editWalletPaygate,
  paygateServices.editWalletPaygate
);

const getWalletPaygates = utilAction.bind(
  paygateAction.getWalletPaygates,
  paygateServices.getWalletPaygates
);

const getWalletPaygate = utilAction.bind(
  paygateAction.getWalletPaygate,
  paygateServices.getWalletPaygate
);

const getWalletStaff = utilAction.bind(
  paygateAction.getWalletStaff,
  paygateServices.getWalletStaff
);

const setDisplayWalletPaygate = utilAction.bind(
  paygateAction.setDisplayWalletPaygate,
  paygateServices.setDisplayWalletPaygate
);
