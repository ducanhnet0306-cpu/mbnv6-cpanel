import { utilAction, createRequestTypes } from '.';
import { takeEvery } from 'redux-saga/effects';
import { approveStreetStatisticServices } from 'services';

export const approveStreetStatisticAction = {
  getApproveStreetStatisticsListing: {
    ...createRequestTypes('GET_APPROVE_STREET_STATISTIC_LISTING')
  },

  resetState: { type: 'APPROVE_STREET_STATISTIC_INIT' },

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = approveStreetStatisticAction.saga;
      const items = [saga.watchGetApproveStreetStatisticsListing];

      yield utilAction.watchAll(items);
    },
    *watchGetApproveStreetStatisticsListing() {
      yield takeEvery(
        approveStreetStatisticAction.getApproveStreetStatisticsListing.REQUEST,
        getApproveStreetStatisticsListing
      );
    }
  }
};

const getApproveStreetStatisticsListing = utilAction.bind(
  approveStreetStatisticAction.getApproveStreetStatisticsListing,
  approveStreetStatisticServices.getApproveStreetStatisticsListing
);
