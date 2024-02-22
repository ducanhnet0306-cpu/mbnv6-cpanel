import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { loyaltyReviewServices } from 'services';

const type = 'LOYALTY_REVIEWS';

export const loyaltyReviewAction = {
  /* Get listing */
  getLoyaltyReviews: {
    ...createRequestTypes(`${type}_GET_LISTING`)
  },
  CLEAN_MESSAGE_GET_LOYALTY_REVIEWS: `${type}_CLEAN_MESSAGE_GET_LOYALTY_REVIEWS`,
  cleanMessageGetLoyaltyReviews: () =>
    action(loyaltyReviewAction.CLEAN_MESSAGE_GET_LOYALTY_REVIEWS),
  getLoyaltyReviewsTotal: {
    ...createRequestTypes(`${type}_GET_LISTING_TOTAL`)
  },

  saga: {
    *watchAll() {
      const saga = loyaltyReviewAction.saga;
      const items = [
        saga.watchGetLoyaltyReviews,
        saga.watchGetLoyaltyReviewsTotal
      ];
      yield utilAction.watchAll(items);
    },
    *watchGetLoyaltyReviews() {
      yield takeEvery(
        loyaltyReviewAction.getLoyaltyReviews.REQUEST,
        getLoyaltyReviews
      );
    },
    *watchGetLoyaltyReviewsTotal() {
      yield takeEvery(
        loyaltyReviewAction.getLoyaltyReviewsTotal.REQUEST,
        getLoyaltyReviewsTotal
      );
    }
  }
};

const getLoyaltyReviews = utilAction.bind(
  loyaltyReviewAction.getLoyaltyReviews,
  loyaltyReviewServices.getLoyaltyReviews
);

const getLoyaltyReviewsTotal = utilAction.bind(
  loyaltyReviewAction.getLoyaltyReviewsTotal,
  loyaltyReviewServices.getLoyaltyReviewsTotal
);
