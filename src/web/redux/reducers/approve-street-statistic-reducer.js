import { approveStreetStatisticAction } from 'redux/actions';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  getApproveStreetStatisticsListing: { ...apiState }
};

function approveStreetStatisticReducer(state = initialState, action) {
  let resp = action.response || {};
  let p = action.p || {};

  let { type, response, error } = action;

  switch (action.type) {
    // getApproveStreetStatisticsListing
    case approveStreetStatisticAction.getApproveStreetStatisticsListing
      .REQUEST: {
      return {
        ...state,
        getApproveStreetStatisticsListing: {
          ...state.getApproveStreetStatisticsListing,
          loading: true
        }
      };
    }

    case approveStreetStatisticAction.getApproveStreetStatisticsListing
      .SUCCESS: {
      if (!p.total_only) {
        let oldResp = { ...state.getApproveStreetStatisticsListing.result };
        delete oldResp.items; // hard-code fields
        response = { ...oldResp, ...response };
      }
      return {
        ...state,
        getApproveStreetStatisticsListing: { ...apiState, result: response }
      };
    }

    case approveStreetStatisticAction.getApproveStreetStatisticsListing
      .FAILURE: {
      return {
        ...state,
        getApproveStreetStatisticsListing: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    default:
      return state;
  }
}

export default approveStreetStatisticReducer;
