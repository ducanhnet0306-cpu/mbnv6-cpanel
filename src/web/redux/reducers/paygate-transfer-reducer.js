import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { paygateTransferAction } from 'redux/actions';
import { resources } from 'resources';

const initialState = {
  getPaygateTransferSends: {
    total: 0,
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    paygateTransferSends: []
  },
  rejectSend: { ...DEFAULT_MSG },
  GetPaygateTransfers: {
    loading: false,
    amount_total: 0,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    paygateTransfers: []
  },
  updateReceive: { ...DEFAULT_MSG },
  updateReject: { ...DEFAULT_MSG },

  receiveInfo: undefined,

  loading: false,
  message: null
};

export default function paygateTransferReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};
  const { error, response } = action;
  switch (action.type) {
    case paygateTransferAction.CLEAR_ALL_GET_PAYGATE_TRANSFER_SENDS:
      return {
        ...state,
        getPaygateTransferSends: {
          loading: false,
          pageCount: 0,
          paygateTransferSends: [],
          message: { ...DEFAULT_MSG }
        },
        rejectSend: { ...DEFAULT_MSG }
      };

    // Get getPaygatestranfer sends.
    case paygateTransferAction.getPaygateTransferSends.REQUEST:
      return {
        ...state,
        getPaygateTransferSends: {
          loading: true,
          total: 0,
          paygateTransferSends: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case paygateTransferAction.getPaygateTransferSends.SUCCESS:
      // Add 'index' property.
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const paygateTransferSends = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));

      return {
        ...state,
        getPaygateTransferSends: {
          ...state.getPaygateTransferSends,
          total: resp.total,
          loading: false,
          pageCount: pageInfo.pageCount,
          paygateTransferSends
        }
      };
    case paygateTransferAction.getPaygateTransferSends.FAILURE:
      return {
        ...state,
        getPaygateTransferSends: {
          ...state.getPaygateTransferSends,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Reject send.
    case paygateTransferAction.rejectSend.REQUEST:
      return { ...state, rejectSend: { ...DEFAULT_MSG } };
    case paygateTransferAction.rejectSend.SUCCESS:
      return {
        ...state,
        rejectSend: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };
    case paygateTransferAction.rejectSend.FAILURE:
      return {
        ...state,
        rejectSend: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };
    case paygateTransferAction.addPaygateTranfer.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }
    case paygateTransferAction.addPaygateTranfer.SUCCESS: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: resources.common.addSuccess
        }
      };
    }
    case paygateTransferAction.addPaygateTranfer.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case paygateTransferAction.receiveInfo.REQUEST: {
      return {
        ...state,
        receiveInfo: initialState.receiveInfo,
        loading: true,
        message: null
      };
    }
    case paygateTransferAction.receiveInfo.SUCCESS: {
      return {
        ...state,
        receiveInfo: response,
        loading: false,
        message: null
      };
    }
    case paygateTransferAction.receiveInfo.FAILURE: {
      return {
        ...state,
        receiveInfo: initialState.receiveInfo,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case paygateTransferAction.CLEAR_MESSAGE: {
      return {
        ...state,
        message: null
      };
    }

    //get paygateTransfers
    case paygateTransferAction.getPaygateTransfers.REQUEST:
      return {
        ...state,
        GetPaygateTransfers: {
          loading: true,
          total: 0,
          amount_total: 0,
          paygateTransfers: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case paygateTransferAction.getPaygateTransfers.SUCCESS:
      const receivesPageInfo = getPageInfo(p.offset, p.limit, resp.total);
      const paygateTransfers = resp.items.map((paygateTransfer, index) => ({
        ...paygateTransfer,
        index: p.offset + index + 1
      }));
      console.log('amount_total: ', resp.amount_total);
      return {
        ...state,
        GetPaygateTransfers: {
          ...state.GetPaygateTransfers,
          total: resp.total,
          amount_total: resp.amount_total,
          loading: false,
          pageCount: receivesPageInfo.pageCount,
          paygateTransfers
        }
      };

    case paygateTransferAction.getPaygateTransfers.FAILURE:
      return {
        ...state,
        GetPaygateTransfers: {
          ...state.GetPaygateTransfers,
          loading: false,
          total: 0,
          amount_total: 0,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    //update Receive
    case paygateTransferAction.updateReceive.REQUEST:
      return { ...state, updateReceive: { ...DEFAULT_MSG } };

    case paygateTransferAction.updateReceive.SUCCESS:
      return {
        ...state,
        updateReceive: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };

    case paygateTransferAction.updateReceive.FAILURE:
      return {
        ...state,
        updateReceive: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    //update Reject
    case paygateTransferAction.updateReject.REQUEST:
      return { ...state, updateReject: { ...DEFAULT_MSG } };

    case paygateTransferAction.updateReject.SUCCESS:
      return {
        ...state,
        updateReject: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };

    case paygateTransferAction.updateReject.FAILURE:
      return {
        ...state,
        updateReject: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    default:
      return state;
  }
}
