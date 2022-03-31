import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { couponServices } from 'services';

export const couponAction = {
  resetState: { type: 'COUPON_INIT' },
  getCoupons: { ...createRequestTypes('COUPON_GET_COUPONS') },
  getRewards: { ...createRequestTypes('COUPON_GET_REWARDS') },
  getRewardTypes: { ...createRequestTypes('COUPON_GET_REWARDTYPES') },
  activeCoupon: { ...createRequestTypes('COUPON_ACTIVE') },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = couponAction.saga;
      const items = [
        saga.watchGetCoupons,
        saga.watchGetRewards,
        saga.watchGetRewardTypes,
        saga.watchActiveCoupon
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetCoupons() {
      yield takeEvery(couponAction.getCoupons.REQUEST, getCoupons);
    },

    *watchGetRewards() {
      yield takeEvery(couponAction.getRewards.REQUEST, getRewards);
    },

    *watchGetRewardTypes() {
      yield takeEvery(couponAction.getRewardTypes.REQUEST, getRewardTypes);
    },

    *watchActiveCoupon() {
      yield takeEvery(couponAction.activeCoupon.REQUEST, activeCoupon);
    }
  }
};

const getCoupons = utilAction.bind(
  couponAction.getCoupons,
  couponServices.getCoupons
);

const getRewards = utilAction.bind(
  couponAction.getRewards,
  couponServices.getRewards
);

const getRewardTypes = utilAction.bind(
  couponAction.getRewardTypes,
  couponServices.getRewardTypes
);

const activeCoupon = utilAction.bind(
  couponAction.activeCoupon,
  couponServices.activeCoupon
);
