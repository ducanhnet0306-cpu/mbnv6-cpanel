import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { paygateTransferAction } from 'redux/actions';

const initialState = {
  getPaygateTransferSends: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    paygateTransferSends: []
  },
  rejectSend: { ...DEFAULT_MSG }
};

export default function paygateTransferReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};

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

    default:
      return state;
  }
}
