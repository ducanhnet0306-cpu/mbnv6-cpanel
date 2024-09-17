import { takeEvery } from 'redux-saga/effects';
import { depositServices } from 'services/deposit-services';
import { createRequestTypes, utilAction, action } from '.';

export const depositAction = {
  CLEAR_DEPOSIT: 'DEPOSIT_CLEAR_DEPOSIT',
  /** Xóa kết quả giao dịch, để thực hiện lại giao dịch. */
  clearDeposit: () => action(depositAction.CLEAR_DEPOSIT),
  cashDeposit: { ...createRequestTypes('DESPOSIT_CASH_DEPOSIT') },
  CLEAR_MESSAGE: 'DEPOSIT_CLEAR_MESSAGE',
  clearMessage: () => action(depositAction.CLEAR_MESSAGE),
  getPaygates: { ...createRequestTypes('DEPOSIT_GET_PAYGATES') },
  bankDeposit: { ...createRequestTypes('DEPOSIT_BANK_DEPOSIT') },
  walletDeposit: { ...createRequestTypes('DEPOSIT_WALLET_DEPOSIT') },
  getDepositLevel: { ...createRequestTypes('DEPOSIT_GET_DEPOSIT_LEVEL') },

  saga: {
    *watchAll() {
      const saga = depositAction.saga;
      const items = [
        saga.watchCashDeposit,
        saga.watchBankDeposit,
        saga.watchWalletDeposit,
        saga.watchGetPaygates,
        saga.watchGetDepositLevel
      ];
      yield utilAction.watchAll(items);
    },

    *watchCashDeposit() {
      yield takeEvery(depositAction.cashDeposit.REQUEST, cashDeposit);
    },

    *watchBankDeposit() {
      yield takeEvery(depositAction.bankDeposit.REQUEST, bankDeposit);
    },

    *watchWalletDeposit() {
      yield takeEvery(depositAction.walletDeposit.REQUEST, walletDeposit);
    },

    *watchGetPaygates() {
      yield takeEvery(depositAction.getPaygates.REQUEST, getPaygates);
    },

    *watchGetDepositLevel() {
      yield takeEvery(depositAction.getDepositLevel.REQUEST, getDepositLevel);
    }
  }
};

const cashDeposit = utilAction.bind(
  depositAction.cashDeposit,
  depositServices.cashDeposit
);

const bankDeposit = utilAction.bind(
  depositAction.bankDeposit,
  depositServices.bankDeposit
);

const getPaygates = utilAction.bind(
  depositAction.getPaygates,
  depositServices.getPaygates
);

const walletDeposit = utilAction.bind(
  depositAction.walletDeposit,
  depositServices.walletDeposit
);

const getDepositLevel = utilAction.bind(
  depositAction.getDepositLevel,
  depositServices.getDepositLevel
);
