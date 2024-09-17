import { takeEvery } from 'redux-saga/effects';
import { action, createRequestTypes, utilAction } from './util-action';
import { reportPaymentServices } from 'services/report-payment-services';

export const reportPaymentAction = {
  getReportPayment: {
    ...createRequestTypes('REPORT_PAYMENT_GET_REPORT_PAYMENT')
  },
  getDetailReportPayment: {
    ...createRequestTypes('REPORT_PAYMENT_GET_DETAIL_REPORT_PAYMENT')
  },
  CLEAR_ALL_GET_REPORT_PAYMENT: 'CLEAR_ALL_GET_REPORT_PAYMENT',
  CLEAR_ALL_GET_DETAIL_REPORT_PAYMENT: 'CLEAR_ALL_GET_DETAIL_REPORT_PAYMENT',
  clearAllReportPayment: () =>
    action(reportPaymentAction.CLEAR_ALL_GET_REPORT_PAYMENT),

  saga: {
    *watchAll() {
      const saga = reportPaymentAction.saga;
      const items = [
        saga.watchGetReportPayment,
        saga.watchGetDetailReportPayment
      ];

      yield utilAction.watchAll(items);
    },
    *watchGetReportPayment() {
      yield takeEvery(
        reportPaymentAction.getReportPayment.REQUEST,
        getReportPayment
      );
    },
    *watchGetDetailReportPayment() {
      yield takeEvery(
        reportPaymentAction.getDetailReportPayment.REQUEST,
        getDetailReportPayment
      );
    }
  }
};

const getReportPayment = utilAction.bind(
  reportPaymentAction.getReportPayment,
  reportPaymentServices.getReportPayment
);

const getDetailReportPayment = utilAction.bind(
  reportPaymentAction.getDetailReportPayment,
  reportPaymentServices.getDetailReportPayment
);
