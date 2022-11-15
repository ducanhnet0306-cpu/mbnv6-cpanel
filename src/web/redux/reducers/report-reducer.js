import { reportAction } from 'redux/actions/report-action';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  result: {},
  total: 0,
  reports: [],
  loading: false,
  onDeleteSuccess: false,
  message: {
    ...DEFAULT_MSG
  }
};

export default function reportReducer(state = initialState, action) {
  let { response, type, error } = action;

  switch (type) {
    // GET reports
    case reportAction.getReports.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case reportAction.getReports.SUCCESS:
      const { items } = response;
      return {
        ...state,
        reports: items,
        loading: false
      };

    case reportAction.getReports.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // GET detail report
    case reportAction.getReport.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case reportAction.getReport.SUCCESS:
      return {
        ...state,
        loading: false,
        result: { ...response }
      };

    case reportAction.getReport.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // GET total reports
    case reportAction.getTotalReports.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case reportAction.getTotalReports.SUCCESS:
      const { total } = response;
      return {
        ...state,
        loading: false,
        total: total
      };

    case reportAction.getTotalReports.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // CREATE report
    case reportAction.createReport.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case reportAction.createReport.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case reportAction.createReport.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // UPDATE report
    case reportAction.updateReport.REQUEST:
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };

    case reportAction.updateReport.SUCCESS:
      return {
        ...state,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case reportAction.updateReport.FAILURE:
      return {
        ...state,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // DELETE report
    case reportAction.deleteReport.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        onDeleteSuccess: false
      };

    case reportAction.deleteReport.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        onDeleteSuccess: true
      };

    case reportAction.deleteReport.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // Clean message
    case reportAction.CLEAR_ALL_GET_REPORT:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
