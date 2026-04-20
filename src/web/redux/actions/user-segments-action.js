import { userSegmentsServices } from 'services/user-segments-services';
import { action, createRequestTypes, utilAction } from './util-action';
import { takeEvery } from 'redux-saga/effects';

export const userSegmentsAction = {
  getUserSegments: { ...createRequestTypes('USER_SEGMENTS_GET_USER_SEGMENTS') },
  getUserSegmentsFilters: {
    ...createRequestTypes('USER_SEGMENTS_GET_USER_SEGMENTS_FILTERS')
  },
  CLEAR_ALL_GET_USER_SEGMENTS: 'CLEAR_ALL_GET_USER_SEGMENTS',
  clearAllUserSegments: () =>
    action(userSegmentsAction.CLEAR_ALL_GET_USER_SEGMENTS),

  saga: {
    *watchAll() {
      const saga = userSegmentsAction.saga;
      const items = [
        saga.watchGetUserSegments,
        saga.watchGetUserSegmentsFilters
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetUserSegments() {
      yield takeEvery(
        userSegmentsAction.getUserSegments.REQUEST,
        getUserSegments
      );
    },
    *watchGetUserSegmentsFilters() {
      yield takeEvery(
        userSegmentsAction.getUserSegmentsFilters.REQUEST,
        getUserSegmentsFilters
      );
    }
  }
};

const getUserSegments = utilAction.bind(
  userSegmentsAction.getUserSegments,
  userSegmentsServices.getUserSegments
);

const getUserSegmentsFilters = utilAction.bind(
  userSegmentsAction.getUserSegmentsFilters,
  userSegmentsServices.getUserSegmentsFilters
);
