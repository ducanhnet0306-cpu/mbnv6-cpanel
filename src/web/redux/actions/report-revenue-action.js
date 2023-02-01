import { action, utilAction, createRequestTypes } from '.';
import { takeEvery } from 'redux-saga/effects';
import { reportRevenuesServices } from 'services';

export const reportRevenueAction = {
  getReportRevenues: {
    ...createRequestTypes('REPORT_REVENUES_GET_REPORT_REVENUES')
  },
  getReportRevenueDetails: {
    ...createRequestTypes('REPORT_REVENUE_DETAILS_GET_REPORT_REVENUE_DETAILS')
  },
  CLEAR_ALL_GET_REPORT_REVENUES: 'CLEAR_ALL_GET_REPORT_REVENUES',
  CLEAR_ALL_GET_REPORT_REVENUE_DETAILS: 'CLEAR_ALL_GET_REPORT_REVENUE_DETAILS',

  clearAllReportRevenueDetails: () =>
    action(reportRevenueAction.CLEAR_ALL_GET_REPORT_REVENUE_DETAILS),
  clearAllReportRevenues: () =>
    action(reportRevenueAction.CLEAR_ALL_GET_REPORT_REVENUES),

  saga: {
    *watchAll() {
      const saga = reportRevenueAction.saga;
      const items = [saga.watchGetReports, saga.watchGetReportRevenueDetails];

      yield utilAction.watchAll(items);
    },

    *watchGetReports() {
      yield takeEvery(
        reportRevenueAction.getReportRevenues.REQUEST,
        getReportRevenues
      );
    },
    *watchGetReportRevenueDetails() {
      yield takeEvery(
        reportRevenueAction.getReportRevenueDetails.REQUEST,
        getReportRevenueDetails
      );
    }
  }
};

const getReportRevenues = utilAction.bind(
  reportRevenueAction.getReportRevenues,
  reportRevenuesServices.getReportRevenues
);

const getReportRevenueDetails = utilAction.bind(
  reportRevenueAction.getReportRevenueDetails,
  reportRevenuesServices.getReportRevenueDetails
);
