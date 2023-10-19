import { cdrStatisticsServices } from 'services';
import { utilAction, createRequestTypes, action } from '.';
import { takeEvery } from 'redux-saga/effects';

export const cdrStatisticsAction = {
  getListCdrStatistics: {
    ...createRequestTypes('CDR_STATISTICS_GET_LIST_CDR_STATISTICS')
  },
  getTotalStatistics: {
    ...createRequestTypes('CDR_STATISTICS_GET_TOTAL_STATISTICS')
  },
  CLEAN_MESSAGE: 'CDR_STATISTICS_CLEAN_MESSAGE',
  cleanMessage: () => action(cdrStatisticsAction.CLEAN_MESSAGE),
  saga: {
    *watchAll() {
      const saga = cdrStatisticsAction.saga;
      const items = [
        saga.watchGetListCdrStatistics,
        saga.watchGetTotalStatistics
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetListCdrStatistics() {
      yield takeEvery(
        cdrStatisticsAction.getListCdrStatistics.REQUEST,
        getListCdrStatistics
      );
    },
    *watchGetTotalStatistics() {
      yield takeEvery(
        cdrStatisticsAction.getTotalStatistics.REQUEST,
        getTotalStatistics
      );
    }
  }
};

const getListCdrStatistics = utilAction.bind(
  cdrStatisticsAction.getListCdrStatistics,
  cdrStatisticsServices.getListCdrStatistics
);

const getTotalStatistics = utilAction.bind(
  cdrStatisticsAction.getTotalStatistics,
  cdrStatisticsServices.getTotalStatistics
);
