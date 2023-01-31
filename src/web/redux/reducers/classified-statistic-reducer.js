import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { classifiedsStatisticAction } from 'redux/actions/classifieds-statistics-action';

export const initialState = {
  result: {},
  total: 0,
  getClassifiedsStatistics: {
    total: 0,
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
    // GET classifiedsStatistics
    case classifiedsStatisticAction.getClassifiedsStatistics.REQUEST:
      return {
        ...state,
        loading: true,
        getClassifiedsStatistics: {
          total: 0,
          loading: false,
          message: { ...DEFAULT_MSG },
          classifiedsStatisticsItems: []
        },
        message: { ...DEFAULT_MSG }
      };

    case classifiedsStatisticAction.getClassifiedsStatistics.SUCCESS:
      const { items, total } = response;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const classifiedsStatisticsItems = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getClassifiedsStatistics: {
          total: total,
          loading: false,
          message: { ...DEFAULT_MSG },
          pageCount: pageInfo.pageCount,
          classifiedsStatisticsItems
        },
        total: total,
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

    default:
      return state;
  }
}
