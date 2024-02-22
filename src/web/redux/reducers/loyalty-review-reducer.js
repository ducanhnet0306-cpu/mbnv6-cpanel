import { loyaltyReviewAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  loyaltyReviews: { list: [], loading: false, message: { ...DEFAULT_MSG } }
};

function loyaltyReviewReducer(state = initialState, action) {
  let { type, response, error } = action;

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
        index: index + 1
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

    default:
      return state;
  }
}
export default loyaltyReviewReducer;
