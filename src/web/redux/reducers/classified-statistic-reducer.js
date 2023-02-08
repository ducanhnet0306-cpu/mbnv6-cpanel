import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { classifiedsStatisticAction } from 'redux/actions/classifieds-statistics-action';

export const initialState = {
  totalList: {},
  getClassifiedsStatistics: {
    loading: false,
    message: { ...DEFAULT_MSG },

    classifiedsStatisticsItems: []
  },
  loading: false,
  onDeleteSuccess: false,
  message: {
    ...DEFAULT_MSG
  }
};
export default function classifiedStatisticReducer(
  state = initialState,
  action
) {
  let { response, type, error } = action;
  let p = action.p || {};
  switch (type) {
    // GET (totalClassifiedsStatistics).
    case classifiedsStatisticAction.getTotalClassifiedsStatistics.REQUEST: {
      return {
        ...state,
        totalList: {},
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case classifiedsStatisticAction.getTotalClassifiedsStatistics.SUCCESS: {
      return {
        ...state,
        totalList: response,
        loading: false
      };
    }

    case classifiedsStatisticAction.getTotalClassifiedsStatistics.FAILURE: {
      return {
        ...initialState
      };
    }

    // GET classifiedsStatistics
    case classifiedsStatisticAction.getClassifiedsStatistics.REQUEST:
      return {
        ...state,
        loading: true,
        getClassifiedsStatistics: {
          loading: false,
          message: { ...DEFAULT_MSG },
          classifiedsStatisticsItems: []
        },
        message: { ...DEFAULT_MSG }
      };

    case classifiedsStatisticAction.getClassifiedsStatistics.SUCCESS:
      const { items } = response;
      return {
        ...state,
        getClassifiedsStatistics: {
          loading: false,
          message: { ...DEFAULT_MSG },
          classifiedsStatisticsItems: items
        },
        loading: false
      };

    case classifiedsStatisticAction.getClassifiedsStatistics.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // Clean message
    case classifiedsStatisticAction.CLEAR_ALL_GET_CLASSIFIEDS_STATISTICS:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    case classifiedsStatisticAction.resetState.type: {
      return initialState;
    }

    default:
      return state;
  }
}
