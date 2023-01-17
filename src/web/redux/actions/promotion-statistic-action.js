import { action, createRequestTypes, utilAction } from '.';
import { promotionStatisticServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const promotionStatisticAction = {
  getPromotionStatistics: { ...createRequestTypes('GET_PROMOTION_STATISTICS') },
  getTotalPromotionStatistics: {
    ...createRequestTypes('GET_TOTAL_PROMOTION_STATISTICS')
  },

  CLEAN_MESSAGE: 'PROMOTION_STATISTICS_CLEAN_MESSAGE',
  cleanMessage: () => action(promotionStatisticAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = promotionStatisticAction.saga;
      const items = [
        saga.watchGetPromotionStatistics,
        saga.watchGetTotalPromotionStatistics
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetPromotionStatistics() {
      yield takeEvery(
        promotionStatisticAction.getPromotionStatistics.REQUEST,
        getPromotionStatistics
      );
    },

    *watchGetTotalPromotionStatistics() {
      yield takeEvery(
        promotionStatisticAction.getTotalPromotionStatistics.REQUEST,
        getTotalPromotionStatistics
      );
    }
  }
};

const getPromotionStatistics = utilAction.bind(
  promotionStatisticAction.getPromotionStatistics,
  promotionStatisticServices.getPromotionStatistics
);

const getTotalPromotionStatistics = utilAction.bind(
  promotionStatisticAction.getTotalPromotionStatistics,
  promotionStatisticServices.getTotalPromotionStatistics
);
