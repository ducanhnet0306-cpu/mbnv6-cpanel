import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { paymentsStaffServices } from 'services';

export const paymentsStaffAction = {
  resetState: { type: 'PAYMENT_STAFF_INIT' },

  getInvoicesByPhone: {
    ...createRequestTypes('PAYMENT_STAFF_GET_INVOICES_BY_PHONE')
  },

  getUserByPhone: { ...createRequestTypes('PAYMENT_STAFF_GET_USER') },

  setStep: {
    type: 'PAYMENT_STAFF_SET_STEP',
    run: p => ({ p, type: paymentsStaffAction.setStep.type })
  },

  setSelectionList: {
    type: 'PAYMENT_STAFF_SET_SELECTION_LIST',
    run: p => ({ p, type: paymentsStaffAction.setSelectionList.type })
  },

  setSuccessList: {
    type: 'PAYMENT_STAFF_SET_SUCCESS_LIST',
    run: p => ({ p, type: paymentsStaffAction.setSuccessList.type })
  },

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = paymentsStaffAction.saga;
      const items = [saga.watchGetInvoicesByPhone, saga.watchGetUserByPhone];

      yield utilAction.watchAll(items);
    },

    *watchGetInvoicesByPhone() {
      yield takeEvery(
        paymentsStaffAction.getInvoicesByPhone.REQUEST,
        getInvoicesByPhone
      );
    },

    *watchGetUserByPhone() {
      yield takeEvery(
        paymentsStaffAction.getUserByPhone.REQUEST,
        getUserByPhone
      );
    }
  }
};

const getInvoicesByPhone = utilAction.bind(
  paymentsStaffAction.getInvoicesByPhone,
  paymentsStaffServices.getInvoicesByPhone
);

const getUserByPhone = utilAction.bind(
  paymentsStaffAction.getUserByPhone,
  paymentsStaffServices.getUserByPhone
);
