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

  saga: {
    *watchAll() {
      const saga = loyaltyRedeemAction.saga;
      const items = [saga.watchGetLoyaltyRedeems];
      yield utilAction.watchAll(items);
    },
    *watchGetLoyaltyRedeems() {
      yield takeEvery(
        loyaltyRedeemAction.getLoyaltyRedeems.REQUEST,
        getLoyaltyRedeems
      );
    }
  }
};

const getLoyaltyRedeems = utilAction.bind(
  loyaltyRedeemAction.getLoyaltyRedeems,
  loyaltyRedeemServices.getLoyaltyRedeems
);
