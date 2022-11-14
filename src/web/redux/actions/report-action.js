import { takeEvery } from 'redux-saga/effects';
import { reportService } from 'services/report-service';
import { action, createRequestTypes, utilAction } from '.';

export const reportAction = {
  getReports: { ...createRequestTypes('REPORT_GET_REPORTS') },
  getReport: { ...createRequestTypes('REPORT_GET_REPORT') },
  createReport: { ...createRequestTypes('REPORT_CREATE_REPORT') },
  updateReport: { ...createRequestTypes('REPORT_UPDATE_REPORT') },
  deleteReport: { ...createRequestTypes('REPORT_DELETE_REPORT') },
  getTotalReports: { ...createRequestTypes('REPORT_GET_TOTAL_REPORTS') },
  CLEAR_ALL_GET_REPORT: 'REPORT_CLEAR_ALL_GET_REPORT',
  clearAllGetReport: () => action(reportAction.CLEAR_ALL_GET_REPORT),

  saga: {
    *watchAll() {
      const saga = reportAction.saga;
      const items = [
        saga.watchGetReports,
        saga.watchGetReport,
        saga.watchCreateReport,
        saga.watchUpdateReport,
        saga.watchDeleteReport,
        saga.watchGetTotalReports
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetReports() {
      yield takeEvery(reportAction.getReports.REQUEST, getReports);
    },

    *watchGetReport() {
      yield takeEvery(reportAction.getReport.REQUEST, getReport);
    },

    *watchCreateReport() {
      yield takeEvery(reportAction.createReport.REQUEST, createReport);
    },

    *watchUpdateReport() {
      yield takeEvery(reportAction.updateReport.REQUEST, updateReport);
    },

    *watchDeleteReport() {
      yield takeEvery(reportAction.deleteReport.REQUEST, deleteReport);
    },

    *watchGetTotalReports() {
      yield takeEvery(reportAction.getTotalReports.REQUEST, getTotalReports);
    }
  }
};

const getReports = utilAction.bind(
  reportAction.getReports,
  reportService.getReports
);

const getReport = utilAction.bind(
  reportAction.getReport,
  reportService.getReport
);

const createReport = utilAction.bind(
  reportAction.createReport,
  reportService.createReport
);

const updateReport = utilAction.bind(
  reportAction.updateReport,
  reportService.updateReport
);

const deleteReport = utilAction.bind(
  reportAction.deleteReport,
  reportService.deleteReport
);

const getTotalReports = utilAction.bind(
  reportAction.getTotalReports,
  reportService.getTotalReports
);
