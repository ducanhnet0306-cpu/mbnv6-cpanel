import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { loyaltyStatisticsServices } from 'services';

const type = 'LOYALTY_STATISTIC';

export const loyaltyStatisticAction = {
  /* Get listing */
  getLoyaltyStatistics: {
    ...createRequestTypes(`${type}_GET_LISTING`)
  },
  CLEAN_MESSAGE_GET_LISTING_LOYALTY_STATISTIC: `${type}_CLEAN_MESSAGE_GET_LISTING`,
  cleanMessageGetLoyaltyStatistics: () =>
    action(loyaltyStatisticAction.CLEAN_MESSAGE_GET_LISTING_LOYALTY_STATISTIC),
  getLoyaltyStatisticsTotal: {
    ...createRequestTypes(`${type}_GET_LISTING_TOTAL`)
  },

  saga: {
    *watchAll() {
      const saga = loyaltyStatisticAction.saga;
      const items = [
        saga.watchGetLoyaltyStatistics,
        saga.watchGetLoyaltyStatisticsTotal
      ];
      yield utilAction.watchAll(items);
    },
    *watchGetLoyaltyStatistics() {
      yield takeEvery(
        loyaltyStatisticAction.getLoyaltyStatistics.REQUEST,
        getLoyaltyStatistics
      );
    },
    *watchGetLoyaltyStatisticsTotal() {
      yield takeEvery(
        loyaltyStatisticAction.getLoyaltyStatisticsTotal.REQUEST,
        getLoyaltyStatisticsTotal
      );
    }
  }
};

const getLoyaltyStatistics = utilAction.bind(
  loyaltyStatisticAction.getLoyaltyStatistics,
  loyaltyStatisticsServices.getLoyaltyStatistics
);

const getLoyaltyStatisticsTotal = utilAction.bind(
  loyaltyStatisticAction.getLoyaltyStatisticsTotal,
  loyaltyStatisticsServices.getLoyaltyStatisticsTotal
);
