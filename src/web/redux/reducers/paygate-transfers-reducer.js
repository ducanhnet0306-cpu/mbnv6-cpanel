import { paygateTransfersAction } from 'redux/actions';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

export const initialState = {
  GetPaygateTransfers: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    paygateTransfers: []
  },
  updateReceive: { ...DEFAULT_MSG },
  updateReject: { ...DEFAULT_MSG }
};

function paygateTransfersReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};
  switch (action.type) {
    //get paygateTransfers
    case paygateTransfersAction.getPaygateTransfers.REQUEST:
      return {
        ...state,
        GetPaygateTransfers: {
          loading: true,
          total: 0,
          paygateTransfers: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case paygateTransfersAction.getPaygateTransfers.SUCCESS:
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const paygateTransfers = items.map((paygateTransfer, index) => ({
        ...paygateTransfer,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        GetPaygateTransfers: {
          ...state.GetPaygateTransfers,
          loading: false,
          pageCount: pageInfo.pageCount,
          paygateTransfers
        }
      };

    case paygateTransfersAction.getPaygateTransfers.FAILURE:
      return {
        ...state,
        GetPaygateTransfers: {
          ...state.GetPaygateTransfers,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    //update Receive
    case paygateTransfersAction.updateReceive.REQUEST:
      return { ...state, updateReceive: { ...DEFAULT_MSG } };

    case paygateTransfersAction.updateReceive.SUCCESS:
      return {
        ...state,
        updateReceive: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };

    case paygateTransfersAction.updateReceive.FAILURE:
      return {
        ...state,
        updateReceive: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    //update Reject
    case paygateTransfersAction.updateReject.REQUEST:
      return { ...state, updateReject: { ...DEFAULT_MSG } };

    case paygateTransfersAction.updateReject.SUCCESS:
      return {
        ...state,
        updateReject: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };

    case paygateTransfersAction.updateReject.FAILURE:
      return {
        ...state,
        updateReject: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    default:
      return state;
  }
}

export default paygateTransfersReducer;
