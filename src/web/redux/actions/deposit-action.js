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

  saga: {
    *watchAll() {
      const saga = depositAction.saga;
      const items = [saga.cashDeposit];
      yield utilAction.watchAll(items);
    },

    *cashDeposit() {
      yield takeEvery(depositAction.cashDeposit.REQUEST, cashDeposit);
    }
  }
};

const cashDeposit = utilAction.bind(
  depositAction.cashDeposit,
  depositServices.cashDeposit
);
