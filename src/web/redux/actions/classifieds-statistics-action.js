import { action, utilAction, createRequestTypes } from '.';
import { takeEvery } from 'redux-saga/effects';
import { classifiedsStatisticsServices } from 'services';

export const classifiedsStatisticAction = {
  getClassifiedsStatistics: {
    ...createRequestTypes('GET_CLASSIFIEDS_STATISTICS')
  },
  CLEAR_ALL_GET_CLASSIFIEDS_STATISTICS: 'CLEAR_ALL_GET_CLASSIFIEDS_STATISTICS',
  clearAllClassifiedsStatistics: () =>
    action(classifiedsStatisticAction.CLEAR_ALL_GET_CLASSIFIEDS_STATISTICS),

  saga: {
    *watchAll() {
      const saga = classifiedsStatisticAction.saga;
      const items = [saga.watchGetReports];

      yield utilAction.watchAll(items);
    },

    *watchGetReports() {
      yield takeEvery(
        classifiedsStatisticAction.getClassifiedsStatistics.REQUEST,
        getClassifiedsStatistics
      );
    }
  }
};

const getClassifiedsStatistics = utilAction.bind(
  classifiedsStatisticAction.getClassifiedsStatistics,
  classifiedsStatisticsServices.getClassifiedsStatistics
);
