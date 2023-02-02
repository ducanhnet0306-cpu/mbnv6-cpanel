import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { reportRevenueAction } from 'redux/actions/report-revenue-action';

export const initialState = {
  result: {},
  total: 0,
  getReportRevenues: {
    total: 0,
    loading: false,
    message: { ...DEFAULT_MSG },

    reportRevenuesItems: []
  },
  getReportRevenueDetails: {
    total: 0,
    loading: false,
    message: { ...DEFAULT_MSG },
    items: [],
    totals: {}
  },
  loading: false,
  onDeleteSuccess: false,
  message: {
    ...DEFAULT_MSG
  }
};
export default function reportRevenuesReducer(state = initialState, action) {
  let { response, type, error } = action;

  let p = action.p || {};
  switch (type) {
    // GET reportRevenues
    case reportRevenueAction.getReportRevenues.REQUEST:
      return {
        ...state,
        loading: true,
        getReportRevenues: {
          total: 0,
          loading: false,
          message: { ...DEFAULT_MSG },
          reportRevenuesItems: []
        },
        message: { ...DEFAULT_MSG }
      };

    case reportRevenueAction.getReportRevenues.SUCCESS:
      const { items, total } = response;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const reportRevenuesItems = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getReportRevenues: {
          total: total,
          loading: false,
          message: { ...DEFAULT_MSG },
          pageCount: pageInfo.pageCount,
          reportRevenuesItems
        },
        total: total,
        loading: false
      };

    case reportRevenueAction.getReportRevenues.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // Get Report revenue details

    case reportRevenueAction.getReportRevenueDetails.REQUEST:
      return {
        ...state,
        loading: true,
        getReportRevenues: {
          total: 0,
          loading: false,
          message: { ...DEFAULT_MSG },
          reportRevenuesItems: []
        },
        message: { ...DEFAULT_MSG }
      };

    case reportRevenueAction.getReportRevenueDetails.SUCCESS:
      console.log(response);

      return {
        getReportRevenueDetails: {
          items: response.items,
          totals: response.totals,
          total: response.totals.total
        },

        loading: false
      };

    case reportRevenueAction.getReportRevenueDetails.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // Clean message
    case reportRevenueAction.CLEAR_ALL_GET_REPORT_REVENUES:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
