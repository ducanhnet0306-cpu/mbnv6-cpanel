import { loyaltyStatisticAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  statisticList: {
    list: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  total: 0,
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
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case loyaltyStatisticAction.getLoyaltyStatistics.SUCCESS: {
      const listing = response?.details?.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        statisticList: {
          list: listing,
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
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }
    case loyaltyStatisticAction.CLEAN_MESSAGE_GET_LISTING_LOYALTY_STATISTIC: {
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
        total: 0,
        totals: {}
      };
    case loyaltyStatisticAction.getLoyaltyStatisticsTotal.SUCCESS:
      return {
        ...state,
        total: response?.totals?.total,
        totals: response?.totals
      };
    case loyaltyStatisticAction.getLoyaltyStatisticsTotal.FAILURE:
      return {
        ...state,
        total: 0,
        totals: {}
      };

    default:
      return state;
  }
}
export default loyaltyStatisticReducer;
