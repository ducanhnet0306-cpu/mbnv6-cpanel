import { loyaltyReviewAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  loyaltyReviews: {
    list: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  total: 0
};

function loyaltyReviewReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
  switch (type) {
    /* Listing */
    case loyaltyReviewAction.getLoyaltyReviews.REQUEST:
      return {
        ...state,
        loyaltyReviews: { list: [], loading: true, message: { ...DEFAULT_MSG } }
      };
    case loyaltyReviewAction.getLoyaltyReviews.SUCCESS: {
      const listing = response?.items?.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loyaltyReviews: {
          list: listing,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case loyaltyReviewAction.getLoyaltyReviews.FAILURE: {
      return {
        ...state,
        loyaltyReviews: {
          list: [],
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }
    case loyaltyReviewAction.CLEAN_MESSAGE_GET_LOYALTY_REVIEWS: {
      return {
        ...state,
        loyaltyReviews: {
          ...state.loyaltyReviews,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    // Total
    case loyaltyReviewAction.getLoyaltyReviewsTotal.REQUEST:
      return {
        ...state,
        total: 0
      };
    case loyaltyReviewAction.getLoyaltyReviewsTotal.SUCCESS:
      return {
        ...state,
        total: response?.total
      };
    case loyaltyReviewAction.getLoyaltyReviewsTotal.FAILURE:
      return {
        ...state,
        total: 0
      };
    default:
      return state;
  }
}
export default loyaltyReviewReducer;
