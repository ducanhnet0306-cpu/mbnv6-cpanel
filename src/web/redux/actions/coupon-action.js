import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { couponServices } from 'services';
import { action } from './util-action';

export const couponAction = {
  resetState: { type: 'COUPON_INIT' },
  getCoupons: { ...createRequestTypes('COUPON_GET_COUPONS') },
  getTotalCoupons: { ...createRequestTypes('COUPONS_GET_TOTAL_COUPONS') },
  getRewards: { ...createRequestTypes('COUPON_GET_REWARDS') },
  getRewardTypes: { ...createRequestTypes('COUPON_GET_REWARDTYPES') },
  activeCoupon: { ...createRequestTypes('COUPON_ACTIVE') },
  getRewardRules: { ...createRequestTypes('COUPON_GET_REWARD_RULES') },
  addCoupon: { ...createRequestTypes('COUPON_ADD') },
  updateCoupon: { ...createRequestTypes('COUPON_UPDATE') },
  getCoupon: { ...createRequestTypes('COUPON_GET_COUPON') },
  CLEAR_ALL_MODIFY_COUPON: 'COUPON_CLEAR_ALL_MODIFY_COUPON',
  clearAllModifyCoupon: () => action(couponAction.CLEAR_ALL_MODIFY_COUPON),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = couponAction.saga;
      const items = [
        saga.watchGetCoupons,
        saga.watchGetTotalCoupons,
        saga.watchGetRewards,
        saga.watchGetRewardTypes,
        saga.watchActiveCoupon,
        saga.watchGetRewardRules,
        saga.watchAddCoupon,
        saga.watchUpdateCoupon,
        saga.watchGetCoupon
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetCoupons() {
      yield takeEvery(couponAction.getCoupons.REQUEST, getCoupons);
    },

    *watchGetTotalCoupons() {
      yield takeEvery(couponAction.getTotalCoupons.REQUEST, getTotalCoupons);
    },

    *watchGetRewards() {
      yield takeEvery(couponAction.getRewards.REQUEST, getRewards);
    },

    *watchGetRewardTypes() {
      yield takeEvery(couponAction.getRewardTypes.REQUEST, getRewardTypes);
    },

    *watchActiveCoupon() {
      yield takeEvery(couponAction.activeCoupon.REQUEST, activeCoupon);
    },

    *watchGetRewardRules() {
      yield takeEvery(couponAction.getRewardRules.REQUEST, getRewardRules);
    },

    *watchAddCoupon() {
      yield takeEvery(couponAction.addCoupon.REQUEST, addCoupon);
    },

    *watchUpdateCoupon() {
      yield takeEvery(couponAction.updateCoupon.REQUEST, updateCoupon);
    },

    *watchGetCoupon() {
      yield takeEvery(couponAction.getCoupon.REQUEST, getCoupon);
    }
  }
};

const getCoupons = utilAction.bind(
  couponAction.getCoupons,
  couponServices.getCoupons
);

const getTotalCoupons = utilAction.bind(
  couponAction.getTotalCoupons,
  couponServices.getTotalCoupons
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

const getRewardRules = utilAction.bind(
  couponAction.getRewardRules,
  couponServices.getRewardRules
);

const addCoupon = utilAction.bind(
  couponAction.addCoupon,
  couponServices.addCoupon
);

const updateCoupon = utilAction.bind(
  couponAction.updateCoupon,
  couponServices.updateCoupon
);

const getCoupon = utilAction.bind(
  couponAction.getCoupon,
  couponServices.getCoupon
);
