import { loyaltyRedeemAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  loyaltyRedeems: {
    list: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  total: 0
};

function loyaltyRedeemReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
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
        index: p.offset + index + 1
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
    // Total
    case loyaltyRedeemAction.getLoyaltyRedeemsTotal.REQUEST:
      return {
        ...state,
        total: 0
      };
    case loyaltyRedeemAction.getLoyaltyRedeemsTotal.SUCCESS:
      return {
        ...state,
        total: response?.total
      };
    case loyaltyRedeemAction.getLoyaltyRedeemsTotal.FAILURE:
      return {
        ...state,
        total: 0
      };

    default:
      return state;
  }
}
export default loyaltyRedeemReducer;
