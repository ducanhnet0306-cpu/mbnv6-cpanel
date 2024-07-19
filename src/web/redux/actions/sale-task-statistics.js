import { takeEvery } from 'redux-saga/effects';
import { action, createRequestTypes, utilAction } from './util-action';
import { saleTaskStatisticsService } from 'services/sale-task-statistics-service';

export const saleTaskStatisticsAction = {
  getSaleTaskStatistics: {
    ...createRequestTypes('SALE_TASK_STATISTICS_GET_SALE_TASK_STATISTICS')
  },
  CLEAN_MESSAGE: 'SALE_TASK_STATISTICS_CLEAN_MESSAGE',
  cleanMessage: () => action(saleTaskStatisticsAction.CLEAN_MESSAGE),

  saga: {
    *watchAll() {
      const saga = saleTaskStatisticsAction.saga;
      const items = [saga.watchGetSaleTaskStatistics];

      yield utilAction.watchAll(items);
    },

    *watchGetSaleTaskStatistics() {
      yield takeEvery(
        saleTaskStatisticsAction.getSaleTaskStatistics.REQUEST,
        getSaleTaskStatistics
      );
    }
  }
};

const getSaleTaskStatistics = utilAction.bind(
  saleTaskStatisticsAction.getSaleTaskStatistics,
  saleTaskStatisticsService.getSaleTaskStatistics
);
