import { loyaltyRedeemAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  loyaltyRedeems: { list: [], loading: false, message: { ...DEFAULT_MSG } }
};

function loyaltyRedeemReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    /* Listing */
    case loyaltyRedeemAction.getLoyaltyRedeems.REQUEST:
      return {
        ...state,
        loyaltyRedeems: { list: [], loading: true, message: { ...DEFAULT_MSG } }
      };
    case loyaltyRedeemAction.getLoyaltyRedeems.SUCCESS: {
      const listing = response?.items?.map((item, index) => ({
        ...item,
        index: index + 1
      }));
      return {
        ...state,
        loyaltyRedeems: {
          list: listing,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case loyaltyRedeemAction.getLoyaltyRedeems.FAILURE: {
      return {
        ...state,
        loyaltyRedeems: {
          list: [],
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }
    case loyaltyRedeemAction.CLEAN_MESSAGE_GET_LOYALTY_REDEEMS: {
      return {
        ...state,
        loyaltyRedeems: {
          ...state.loyaltyRedeems,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    default:
      return state;
  }
}
export default loyaltyRedeemReducer;
