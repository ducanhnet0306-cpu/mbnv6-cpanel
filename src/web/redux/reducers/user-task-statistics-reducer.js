import { userTaskStatisticsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  userTaskStatistics: [],
  total: 0,
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function userTaskStatisticsReducer(
  state = initialState,
  action
) {
  let { type, response, error } = action;
  let p = action.p;

  switch (type) {
    case userTaskStatisticsAction.getUserTaskStatistics.REQUEST:
      return {
        ...state,
        loading: true,
        userTaskStatistics: [],
        message: { ...DEFAULT_MSG }
      };

    case userTaskStatisticsAction.getUserTaskStatistics.SUCCESS:
      const { items } = response;
      const userTaskList = items.map((userTaskStatistics, index) => ({
        ...userTaskStatistics,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        userTaskStatistics: userTaskList
      };

    case userTaskStatisticsAction.getUserTaskStatistics.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case userTaskStatisticsAction.getTotalUserTaskStatistics.REQUEST:
      return {
        ...state
      };

    case userTaskStatisticsAction.getTotalUserTaskStatistics.SUCCESS:
      const { total } = response;
      return {
        ...state,
        total: total
      };

    case userTaskStatisticsAction.getTotalUserTaskStatistics.FAILURE:
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };

    case userTaskStatisticsAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
