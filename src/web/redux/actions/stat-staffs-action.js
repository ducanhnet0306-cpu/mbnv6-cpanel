import { takeEvery } from 'redux-saga/effects';
import { statStaffsService } from 'services/stat-staffs-service';
import { action, createRequestTypes, utilAction } from './util-action';

export const statStaffsAction = {
  getStatStaffs: { ...createRequestTypes('GET_STAT_STAFFS') },
  CLEAN_MESSAGE: 'STAT_STAFFS_CLEAN_MESSAGE',
  cleanMessage: () => action(statStaffsAction.CLEAN_MESSAGE, {}),

  //saga watcher
  saga: {
    *watchAll() {
      const saga = statStaffsAction.saga;
      const items = [saga.watchGetStatStaffs];

      yield utilAction.watchAll(items);
    },

    *watchGetStatStaffs() {
      yield takeEvery(statStaffsAction.getStatStaffs.REQUEST, getStatStaffs);
    }
  }
};

const getStatStaffs = utilAction.bind(
  statStaffsAction.getStatStaffs,
  statStaffsService.getStatStaffs
);
