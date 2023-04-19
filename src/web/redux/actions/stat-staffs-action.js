import { takeEvery } from 'redux-saga/effects';
import { statStaffsService } from 'services/stat-staffs-service';
import { action, createRequestTypes, utilAction } from './util-action';

export const statStaffsAction = {
  getStatStaffs: { ...createRequestTypes('STAT_STAFFS_GET_STAT_STAFFS') },
  getStatisticStatStaffs: {
    ...createRequestTypes('STAT_STAFFS_GET_STATISTIC_STAT_STAFFS')
  },
  getTotalStatisticStatStaffs: {
    ...createRequestTypes('STAT_STAFFS_GET_TOTAL_STATISTIC_STAT_STAFFS')
  },
  CLEAN_MESSAGE: 'STAT_STAFFS_CLEAN_MESSAGE',
  cleanMessage: () => action(statStaffsAction.CLEAN_MESSAGE, {}),

  //saga watcher
  saga: {
    *watchAll() {
      const saga = statStaffsAction.saga;
      const items = [
        saga.watchGetStatStaffs,
        saga.watchGetStatisticStatStaffs,
        saga.watchGetTotalStatisticStatStaffs
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetStatStaffs() {
      yield takeEvery(statStaffsAction.getStatStaffs.REQUEST, getStatStaffs);
    },

    *watchGetStatisticStatStaffs() {
      yield takeEvery(
        statStaffsAction.getStatisticStatStaffs.REQUEST,
        getStatisticStatStaffs
      );
    },

    *watchGetTotalStatisticStatStaffs() {
      yield takeEvery(
        statStaffsAction.getTotalStatisticStatStaffs.REQUEST,
        getTotalStatisticStatStaffs
      );
    }
  }
};

const getStatStaffs = utilAction.bind(
  statStaffsAction.getStatStaffs,
  statStaffsService.getStatStaffs
);

const getStatisticStatStaffs = utilAction.bind(
  statStaffsAction.getStatisticStatStaffs,
  statStaffsService.getStatisticStatStaffs
);

const getTotalStatisticStatStaffs = utilAction.bind(
  statStaffsAction.getTotalStatisticStatStaffs,
  statStaffsService.getTotalStatisticStatStaffs
);
