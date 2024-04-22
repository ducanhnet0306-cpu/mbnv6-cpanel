import { loyaltyStatisticAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  statisticList: {
    list: [],
    total: 0,
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  totals: {}
};

function loyaltyStatisticReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
  switch (type) {
    /* Listing */
    case loyaltyStatisticAction.getLoyaltyStatistics.REQUEST:
      return {
        ...state,
        statisticList: {
          list: [],
          total: 0,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case loyaltyStatisticAction.getLoyaltyStatistics.SUCCESS: {
      const listing = response?.items?.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        statisticList: {
          list: listing,
          total: response?.total,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case loyaltyStatisticAction.getLoyaltyStatistics.FAILURE: {
      return {
        ...state,
        statisticList: {
          list: [],
          total: 0,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }
    case loyaltyStatisticAction.CLEAN_MESSAGE_GET_LOYALTY_REDEEMS: {
      return {
        ...state,
        statisticList: {
          ...state.statisticList,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    // Total
    case loyaltyStatisticAction.getLoyaltyStatisticsTotal.REQUEST:
      return {
        ...state,
        totals: {}
      };
    case loyaltyStatisticAction.getLoyaltyStatisticsTotal.SUCCESS:
      return {
        ...state,
        totals: response?.totals
      };
    case loyaltyStatisticAction.getLoyaltyStatisticsTotal.FAILURE:
      return {
        ...state,
        totals: {}
      };

    default:
      return state;
  }
}
export default loyaltyStatisticReducer;
