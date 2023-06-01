import { takeEvery } from 'redux-saga/effects';
import { leadStatisticsServices } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const leadStatisticsAction = {
  getLeadStatistics: {
    ...createRequestTypes('LEAD_STATISTICS_GET_LEAD_STATISTICS')
  },
  getTotalLeadStatistics: {
    ...createRequestTypes('LEAD_STATISTICS_GET_TOTAL_LEAD_STATISTICS')
  },

  CLEAN_MESSAGE: 'LEAD_STATISTICS_LEADS_CLEAN_MESSAGE',
  cleanMessage: () => action(leadStatisticsAction.CLEAN_MESSAGE),

  //saga watcher
  saga: {
    *watchAll() {
      const saga = leadStatisticsAction.saga;
      const items = [
        saga.watchGetLeadStatistics,
        saga.watchGetTotalLeadStatistics
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetLeadStatistics() {
      yield takeEvery(
        leadStatisticsAction.getLeadStatistics.REQUEST,
        getLeadStatistics
      );
    },

    *watchGetTotalLeadStatistics() {
      yield takeEvery(
        leadStatisticsAction.getTotalLeadStatistics.REQUEST,
        getTotalLeadStatistics
      );
    }
  }
};

const getLeadStatistics = utilAction.bind(
  leadStatisticsAction.getLeadStatistics,
  leadStatisticsServices.getLeadStatistics
);

const getTotalLeadStatistics = utilAction.bind(
  leadStatisticsAction.getTotalLeadStatistics,
  leadStatisticsServices.getTotalLeadStatistics
);
