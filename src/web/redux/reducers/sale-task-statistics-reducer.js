import { saleTaskStatisticsAction } from 'redux/actions/sale-task-statistics';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  saleTaskStatistics: [],
  total: 0,
  totals: {},
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function saleTaskStatisticsReducer(
  state = initialState,
  action
) {
  let { type, response, error } = action;
  let p = action.p;

  switch (type) {
    case saleTaskStatisticsAction.getSaleTaskStatistics.REQUEST:
      return {
        ...state,
        loading: true,
        saleTaskStatistics: [],
        message: { ...DEFAULT_MSG }
      };

    case saleTaskStatisticsAction.getSaleTaskStatistics.SUCCESS:
      const { items, total, totals } = response;
      const saleTaskList = items.map((saleTask, index) => ({
        ...saleTask,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        saleTaskStatistics: saleTaskList,
        total: total,
        totals: totals,
        loading: false
      };

    case saleTaskStatisticsAction.getSaleTaskStatistics.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case saleTaskStatisticsAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
