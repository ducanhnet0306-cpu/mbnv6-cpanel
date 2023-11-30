import { takeEvery } from 'redux-saga/effects';
import { createRequestTypes, utilAction } from '.';
import { paygateBankService } from 'services/paygate-bank-service';
import { action } from './util-action';

export const paygateBankAction = {
  filterPaygateBank: {
    ...createRequestTypes('PAYGATE_BANK_FILTER_PAYGATE_BANKS')
  },
  editPaygateBank: { ...createRequestTypes('PAYGATE_BANK_EDIT_PAYGATE_BANKS') },
  getTotalPaygateBank: {
    ...createRequestTypes('PAYGATE_BANK_GET_TOTAL_PAYGATE_BANKS')
  },
  deletePaygateBank: {
    ...createRequestTypes('PAYGATE_BANK_DELETE_PAYGATE_BANKS')
  },
  CLEAR_MESSAGE: 'PAYGATE_TRANFERS_CLEAR_MESSAGE',
  clearMessage: () => action(paygateBankAction.CLEAR_MESSAGE, {}),
  updateApproved: {
    ...createRequestTypes('PAYGATE_BANK_UPDATE_APPROVED')
  },
  CLEAN_MESSAGE_UPDATE_APPROVED: 'PAYGATE_BANK_CLEAN_MESSAGE_UPDATE_APPROVED',
  cleanMessageUpdateApproved: () =>
    action(paygateBankAction.CLEAN_MESSAGE_UPDATE_APPROVED),
  saga: {
    *watchAll() {
      const saga = paygateBankAction.saga;
      const items = [
        saga.watchFilterPaygateBank,
        saga.watchEditPaygateBank,
        saga.watchGetTotalPaygateBank,
        saga.watchDeletePaygateBank,
        saga.watchUpdateApproved
      ];
      yield utilAction.watchAll(items);
    },
    *watchFilterPaygateBank() {
      yield takeEvery(
        paygateBankAction.filterPaygateBank.REQUEST,
        filterPaygateBank
      );
    },
    *watchEditPaygateBank() {
      yield takeEvery(
        paygateBankAction.editPaygateBank.REQUEST,
        editPaygateBank
      );
    },
    *watchGetTotalPaygateBank() {
      yield takeEvery(
        paygateBankAction.getTotalPaygateBank.REQUEST,
        getTotalPaygateBank
      );
    },
    *watchDeletePaygateBank() {
      yield takeEvery(
        paygateBankAction.deletePaygateBank.REQUEST,
        deletePaygateBank
      );
    },
    *watchUpdateApproved() {
      yield takeEvery(paygateBankAction.updateApproved.REQUEST, updateApproved);
    }
  }
};

const filterPaygateBank = utilAction.bind(
  paygateBankAction.filterPaygateBank,
  paygateBankService.filterPaygateBank
);

const editPaygateBank = utilAction.bind(
  paygateBankAction.editPaygateBank,
  paygateBankService.editPaygateBank
);

const getTotalPaygateBank = utilAction.bind(
  paygateBankAction.getTotalPaygateBank,
  paygateBankService.getTotalPayBank
);

const deletePaygateBank = utilAction.bind(
  paygateBankAction.deletePaygateBank,
  paygateBankService.deletePaygateBank
);

const updateApproved = utilAction.bind(
  paygateBankAction.updateApproved,
  paygateBankService.updateApproved
);
