import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { loyaltyRedeemServices } from 'services';

const type = 'LOYALTY_REDEEMS';

export const loyaltyRedeemAction = {
  /* Get listing */
  getLoyaltyRedeems: {
    ...createRequestTypes(`${type}_GET_LISTING`)
  },
  CLEAN_MESSAGE_GET_LOYALTY_REDEEMS: `${type}_CLEAN_MESSAGE_GET_LOYALTY_REDEEMS`,
  cleanMessageGetLoyaltyRedeems: () =>
    action(loyaltyRedeemAction.CLEAN_MESSAGE_GET_LOYALTY_REDEEMS),
  getLoyaltyRedeemsTotal: {
    ...createRequestTypes(`${type}_GET_LISTING_TOTAL`)
  },

  saga: {
    *watchAll() {
      const saga = loyaltyRedeemAction.saga;
      const items = [
        saga.watchGetLoyaltyRedeems,
        saga.watchGetLoyaltyRedeemsTotal
      ];
      yield utilAction.watchAll(items);
    },
    *watchGetLoyaltyRedeems() {
      yield takeEvery(
        loyaltyRedeemAction.getLoyaltyRedeems.REQUEST,
        getLoyaltyRedeems
      );
    },
    *watchGetLoyaltyRedeemsTotal() {
      yield takeEvery(
        loyaltyRedeemAction.getLoyaltyRedeemsTotal.REQUEST,
        getLoyaltyRedeemsTotal
      );
    }
  }
};

const getLoyaltyRedeems = utilAction.bind(
  loyaltyRedeemAction.getLoyaltyRedeems,
  loyaltyRedeemServices.getLoyaltyRedeems
);

const getLoyaltyRedeemsTotal = utilAction.bind(
  loyaltyRedeemAction.getLoyaltyRedeemsTotal,
  loyaltyRedeemServices.getLoyaltyRedeemsTotal
);
