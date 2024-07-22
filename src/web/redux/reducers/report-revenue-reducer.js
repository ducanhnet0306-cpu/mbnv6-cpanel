import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { reportRevenueAction } from 'redux/actions/report-revenue-action';

export const initialState = {
  total: 0,
  getReportRevenues: [],
  getReportRevenueDetails: {
    total: 0,
    loading: false,
    items: [],
    totals: {}
  },
  totals: {},
  loading: false,
  message: {
    ...DEFAULT_MSG
  }
};

export default function reportRevenuesReducer(state = initialState, action) {
  let { response, type, error } = action;
  switch (type) {
    // GET reportRevenues
    case reportRevenueAction.getReportRevenues.REQUEST:
      return {
        ...state,
        loading: true,
        getReportRevenues: [],
        message: { ...DEFAULT_MSG }
      };

    case reportRevenueAction.getReportRevenues.SUCCESS:
      const { items, total, totals } = response;
      return {
        ...state,
        getReportRevenues: items,
        total: total,
        loading: false,
        totals: totals,
        message: { ...DEFAULT_MSG }
      };

    case reportRevenueAction.getReportRevenues.FAILURE:
      return {
        ...state,
        loading: false,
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
        getReportRevenueDetails: {
          total: 0,
          loading: false,
          items: []
        },
        message: { ...DEFAULT_MSG }
      };

    case reportRevenueAction.getReportRevenueDetails.SUCCESS:
      return {
        ...state,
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
