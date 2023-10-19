import { cdrStatisticsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  cdrStatisticsListing: [],
  loading: false,
  total: 0,
  totalStatistics: {},
  message: { ...DEFAULT_MSG }
};

function cdrStatisticsReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;

  switch (type) {
    case cdrStatisticsAction.getListCdrStatistics.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    case cdrStatisticsAction.getListCdrStatistics.SUCCESS: {
      const { items } = response;
      const list = items.map((cdrList, index) => ({
        ...cdrList,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        cdrStatisticsListing: list
      };
    }
    case cdrStatisticsAction.getListCdrStatistics.FAILURE: {
      return {
        ...state,
        loading: false,
        cdrStatisticsListing: [],
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    case cdrStatisticsAction.CLEAN_MESSAGE: {
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };
    }
    case cdrStatisticsAction.getTotalStatistics.REQUEST:
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };
    case cdrStatisticsAction.getTotalStatistics.SUCCESS: {
      return {
        ...state,
        totalStatistics: response?.totals,
        total: response?.totals?.total
      };
    }

    case cdrStatisticsAction.getTotalStatistics.FAILURE: {
      return {
        ...state,
        total: 0,
        totalStatistics: {}
      };
    }

    default:
      return state;
  }
}
export default cdrStatisticsReducer;
