import { action, utilAction, createRequestTypes } from '.';
import { takeEvery } from 'redux-saga/effects';
import { reportRevenuesServices } from 'services';

export const reportRevenueAction = {
  getReportRevenues: {
    ...createRequestTypes('REPORT_REVENUES_GET_REPORT_REVENUES')
  },
  CLEAR_ALL_GET_REPORT_REVENUES: 'CLEAR_ALL_GET_REPORT_REVENUES',
  clearAllReportRevenues: () =>
    action(reportRevenueAction.CLEAR_ALL_GET_REPORT_REVENUES),

  saga: {
    *watchAll() {
      const saga = reportRevenueAction.saga;
      const items = [saga.watchGetReports];

      yield utilAction.watchAll(items);
    },

    *watchGetReports() {
      yield takeEvery(
        reportRevenueAction.getReportRevenues.REQUEST,
        getReportRevenues
      );
    }
  }
};

const getReportRevenues = utilAction.bind(
  reportRevenueAction.getReportRevenues,
  reportRevenuesServices.getReportRevenues
);
