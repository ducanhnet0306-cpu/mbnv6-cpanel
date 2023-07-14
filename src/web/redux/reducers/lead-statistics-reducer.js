import { leadStatisticsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  leadStatistics: [],
  total: 0,
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function leadStatisticsReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;

  switch (type) {
    case leadStatisticsAction.getLeadStatistics.REQUEST:
      return {
        ...state,
        loading: true,
        leadStatistics: [],
        message: { ...DEFAULT_MSG }
      };

    case leadStatisticsAction.getLeadStatistics.SUCCESS:
      const { items } = response;
      const leadsList = items.map((leadStatistics, index) => ({
        ...leadStatistics,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        leadStatistics: leadsList
      };

    case leadStatisticsAction.getLeadStatistics.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case leadStatisticsAction.getTotalLeadStatistics.REQUEST:
      return {
        ...state
      };

    case leadStatisticsAction.getTotalLeadStatistics.SUCCESS:
      const { total } = response;
      return {
        ...state,
        total: total
      };

    case leadStatisticsAction.getTotalLeadStatistics.FAILURE:
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };

    case leadStatisticsAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
