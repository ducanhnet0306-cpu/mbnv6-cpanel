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
  CLEAR_MESSAGE: 'PAYGATE_TRANFERS_CLEAR_MESSAGE',
  clearMessage: () => action(paygateBankAction.CLEAR_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = paygateBankAction.saga;
      const items = [
        saga.watchFilterPaygateBank,
        saga.watchEditPaygateBank,
        saga.watchGetTotalPaygateBank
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
