import { paygateTransAction } from '../actions';
import { addIndex, DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { resources } from 'resources';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

const initialState = {
  paygateTrans: {
    items: [],
    total: 0,

    page: 0,
    pageCount: 0
  },
  paygateTran: undefined,

  loading: false,
  message: {
    type: null,
    content: null
  },
  refesh: false,
  defaultLimit: 20,

  refundPaygateTrans: { ...apiState },

};

export default function paygateTransReducer(state = initialState, action) {
  let { type, error, response, p } = action;

  switch (type) {

    case paygateTransAction.resetState.type: {
      return initialState;
    }

    // refundPaygateTrans
    case paygateTransAction.refundPaygateTrans.REQUEST: {
      return {
        ...state,
        refundPaygateTrans: { ...apiState, loading: true }
      };
    }

    case paygateTransAction.refundPaygateTrans.SUCCESS: {
      return {
        ...state,
        refundPaygateTrans: { ...apiState, result: response }
      };
    }

    case paygateTransAction.refundPaygateTrans.FAILURE: {
      return {
        ...state,
        refundPaygateTrans: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    case paygateTransAction.getPaygateTrans.REQUEST: {
      return {
        ...initialState,
        loading: true,
        message: null
      };
    }
    case paygateTransAction.getPaygateTrans.SUCCESS: {
      let { items, total } = response;
      let pageInfo = getPageInfo(p.offset, p.limit, total);
      addIndex(items, parseInt(p.offset));
      return {
        ...state,
        paygateTrans: {
          ...state.paygateTrans,
          items: items,
          total: total,

          ...pageInfo
        },
        loading: false,
        message: null
      };
    }
    case paygateTransAction.getPaygateTrans.FAILURE: {
      return {
        ...initialState,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case paygateTransAction.getPaygateTran.REQUEST: {
      return {
        ...initialState,
        loading: true,
        message: null
      };
    }
    case paygateTransAction.getPaygateTran.SUCCESS: {
      return {
        ...state,
        paygateTran: response,
        loading: false,
        message: null
      };
    }
    case paygateTransAction.getPaygateTran.FAILURE: {
      return {
        ...initialState,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case paygateTransAction.updatePaygateTran.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null,
        refesh: false
      };
    }
    case paygateTransAction.updatePaygateTran.SUCCESS: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: resources.common.updateSuccess
        },
        refesh: true
      };
    }
    case paygateTransAction.updatePaygateTran.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        },
        refesh: false
      };
    }
    case paygateTransAction.checkPaygateTranStatus.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null,
        refesh: false
      };
    }
    case paygateTransAction.checkPaygateTranStatus.SUCCESS: {
      return {
        ...state,
        loading: false,
        refesh: true,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: resources.common.updateSuccess
        }
      };
    }
    case paygateTransAction.checkPaygateTranStatus.FAILURE: {
      return {
        ...state,
        loading: false,
        refesh: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case paygateTransAction.PAYGATE_TRANS_CLEAN_MESSAGE: {
      return {
        ...state,
        message: null
      };
    }
    default:
      return state;
  }
}
