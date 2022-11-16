import { takeEvery } from 'redux-saga/effects';
import { moitStatsService } from 'services/moit-stats-service';
import { action, createRequestTypes, utilAction } from '.';

export const moitStatsAction = {
  getMoitStats: { ...createRequestTypes('MOIT_STATS_GET_MOIT_STATS') },
  getMoitStatsDetail: {
    ...createRequestTypes('MOIT_STATS_GET_MOIT_STATS_DETAIL')
  },
  createMoitStats: {
    ...createRequestTypes('MOIT_STATS_CREATE_MOIT_STATSMOIT_STATS')
  },
  updateMoitStats: { ...createRequestTypes('MOIT_STATS_UPDATE_MOIT_STATS') },
  deleteMoitStats: { ...createRequestTypes('MOIT_STATS_DELETE_MOIT_STATS') },
  getTotalMoitStats: {
    ...createRequestTypes('MOIT_STATS_GET_TOTAL_MOIT_STATS')
  },
  CLEAR_ALL_GET_MOIT_STATS: 'CLEAR_ALL_GET_MOIT_STATS',
  clearAllGetMoitStats: () => action(moitStatsAction.CLEAR_ALL_GET_MOIT_STATS),

  saga: {
    *watchAll() {
      const saga = moitStatsAction.saga;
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
      yield takeEvery(moitStatsAction.getMoitStats.REQUEST, getMoitStats);
    },

    *watchGetReport() {
      yield takeEvery(
        moitStatsAction.getMoitStatsDetail.REQUEST,
        getMoitStatsDetail
      );
    },

    *watchCreateReport() {
      yield takeEvery(moitStatsAction.createMoitStats.REQUEST, createMoitStats);
    },

    *watchUpdateReport() {
      yield takeEvery(moitStatsAction.updateMoitStats.REQUEST, updateMoitStats);
    },

    *watchDeleteReport() {
      yield takeEvery(moitStatsAction.deleteMoitStats.REQUEST, deleteMoitStats);
    },

    *watchGetTotalReports() {
      yield takeEvery(
        moitStatsAction.getTotalMoitStats.REQUEST,
        getTotalMoitStats
      );
    }
  }
};

const getMoitStats = utilAction.bind(
  moitStatsAction.getMoitStats,
  moitStatsService.getMoitStats
);

const getMoitStatsDetail = utilAction.bind(
  moitStatsAction.getMoitStatsDetail,
  moitStatsService.getMoitStatsDetail
);

const createMoitStats = utilAction.bind(
  moitStatsAction.createMoitStats,
  moitStatsService.createMoitStats
);

const updateMoitStats = utilAction.bind(
  moitStatsAction.updateMoitStats,
  moitStatsService.updateMoitStats
);

const deleteMoitStats = utilAction.bind(
  moitStatsAction.deleteMoitStats,
  moitStatsService.deleteMoitStats
);

const getTotalMoitStats = utilAction.bind(
  moitStatsAction.getTotalMoitStats,
  moitStatsService.getTotalMoitStats
);
