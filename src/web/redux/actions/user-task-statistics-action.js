import { takeEvery } from 'redux-saga/effects';
import { userTaskStatisticsServices } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const userTaskStatisticsAction = {
  getUserTaskStatistics: {
    ...createRequestTypes('USER_TASK_STATISTICS_GET_USER_TASK_STATISTICS')
  },
  getTotalUserTaskStatistics: {
    ...createRequestTypes('USER_TASK_STATISTICS_GET_TOTAL_USER_TASK_STATISTICS')
  },

  CLEAN_MESSAGE: 'USER_TASK_STATISTICS_CLEAN_MESSAGE',
  cleanMessage: () => action(userTaskStatisticsAction.CLEAN_MESSAGE),

  //saga watcher
  saga: {
    *watchAll() {
      const saga = userTaskStatisticsAction.saga;
      const items = [
        saga.watchGetUserTaskStatistics,
        saga.watchGetTotalUserTaskStatistics
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetUserTaskStatistics() {
      yield takeEvery(
        userTaskStatisticsAction.getUserTaskStatistics.REQUEST,
        getUserTaskStatistics
      );
    },

    *watchGetTotalUserTaskStatistics() {
      yield takeEvery(
        userTaskStatisticsAction.getTotalUserTaskStatistics.REQUEST,
        getTotalUserTaskStatistics
      );
    }
  }
};

const getUserTaskStatistics = utilAction.bind(
  userTaskStatisticsAction.getUserTaskStatistics,
  userTaskStatisticsServices.getUserTaskStatistics
);

const getTotalUserTaskStatistics = utilAction.bind(
  userTaskStatisticsAction.getTotalUserTaskStatistics,
  userTaskStatisticsServices.getTotalUserTaskStatistics
);
