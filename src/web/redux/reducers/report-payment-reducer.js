import { reportPaymentAction } from 'redux/actions/report-payment-action';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  total: 0,
  totals: {},
  reportPayment: [],
  reportPaymentDetail: {
    items: [],
    totals: {},
    total: 0
  },
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function reportPaymentReducer(state = initialState, action) {
  let { response, type, error } = action;
  let p = action.p;
  switch (type) {
    // Get report payment
    case reportPaymentAction.getReportPayment.REQUEST:
      return {
        ...state,
        loading: true,
        reportPayment: [],
        message: { ...DEFAULT_MSG }
      };
    case reportPaymentAction.getReportPayment.SUCCESS:
      return {
        ...state,
        loading: false,
        reportPayment: response.items,
        total: response.total,
        totals: response.totals
      };
    case reportPaymentAction.getReportPayment.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // Get detail report payment
    case reportPaymentAction.getDetailReportPayment.REQUEST:
      return {
        ...state,
        loading: true,
        reportPaymentDetail: {},
        message: { ...DEFAULT_MSG }
      };
    case reportPaymentAction.getDetailReportPayment.SUCCESS:
      const { items, total, totals } = response;
      const detailList = items.map((detail, index) => ({
        ...detail,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        reportPaymentDetail: { items: detailList, totals, total }
      };
    case reportPaymentAction.getDetailReportPayment.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // Clean message
    case reportPaymentAction.CLEAR_ALL_GET_REPORT_PAYMENT:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };
    default:
      return state;
  }
}
