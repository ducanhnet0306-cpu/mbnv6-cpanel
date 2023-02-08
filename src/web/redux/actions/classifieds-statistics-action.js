import { action, utilAction, createRequestTypes } from '.';
import { takeEvery } from 'redux-saga/effects';
import { classifiedsStatisticsServices } from 'services';

export const classifiedsStatisticAction = {
  getClassifiedsStatistics: {
    ...createRequestTypes('GET_CLASSIFIEDS_STATISTICS')
  },
  getTotalClassifiedsStatistics: {
    ...createRequestTypes('GET_TOTAL_CLASSIFIEDS_STATISTICS')
  },
  CLEAR_ALL_GET_CLASSIFIEDS_STATISTICS: 'CLEAR_ALL_GET_CLASSIFIEDS_STATISTICS',
  cleanMessage: () =>
    action(classifiedsStatisticAction.CLEAR_ALL_GET_CLASSIFIEDS_STATISTICS),

  resetState: { type: 'CLASSIFIEDS_STATISTIC_INIT' },

  saga: {
    *watchAll() {
      const saga = classifiedsStatisticAction.saga;
      const items = [
        saga.watchGetClassifiedsStatistic,
        saga.watchGetTotalClassifiedsStatistic
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetClassifiedsStatistic() {
      yield takeEvery(
        classifiedsStatisticAction.getClassifiedsStatistics.REQUEST,
        getClassifiedsStatistics
      );
    },

    *watchGetTotalClassifiedsStatistic() {
      yield takeEvery(
        classifiedsStatisticAction.getTotalClassifiedsStatistics.REQUEST,
        getTotalClassifiedsStatistics
      );
    }
  }
};

const getClassifiedsStatistics = utilAction.bind(
  classifiedsStatisticAction.getClassifiedsStatistics,
  classifiedsStatisticsServices.getClassifiedsStatistics
);

const getTotalClassifiedsStatistics = utilAction.bind(
  classifiedsStatisticAction.getTotalClassifiedsStatistics,
  classifiedsStatisticsServices.getTotalClassifiedsStatistics
);
