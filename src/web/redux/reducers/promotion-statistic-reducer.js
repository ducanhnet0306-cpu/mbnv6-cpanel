import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { promotionStatisticAction } from '../actions/promotion-statistic-action';

export const initialState = {
  totalList: {},
  promotionStatistics: [],
  loading: false,
  message: {
    type: null,
    content: null
  }
};

export default function promotionStatisticReducer(
  state = initialState,
  action
) {
  let { type, response, error } = action;

  switch (type) {
    // GET (totalPromotionStatistics).
    case promotionStatisticAction.getTotalPromotionStatistics.REQUEST: {
      return {
        ...state,
        totalList: {},
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case promotionStatisticAction.getTotalPromotionStatistics.SUCCESS: {
      return {
        ...state,
        totalList: response,
        loading: false
      };
    }

    case promotionStatisticAction.getTotalPromotionStatistics.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (promotionStatistics).
    case promotionStatisticAction.getPromotionStatistics.REQUEST: {
      return {
        ...state,
        promotionStatistics: [],
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case promotionStatisticAction.getPromotionStatistics.SUCCESS: {
      const { items } = response;
      return {
        ...state,
        promotionStatistics: items,
        loading: false
      };
    }

    case promotionStatisticAction.getPromotionStatistics.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // CLEAN.
    case promotionStatisticAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };
    }

    default:
      return state;
  }
}
