import { walletAction } from 'redux/actions';

const initialState = {
  step: 0,
  refund: {
    loading: false,
    response: undefined,
    message: { type: null, content: null }
  },
  getTrantypesValid: {
    loading: false,
    response: undefined,
    message: { type: null, content: null }
  }
};

function walletReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    case walletAction.resetState.type: {
      return initialState;
    }

    case walletAction.setStep.type: {
      return { ...state, step: p };
    }

    case walletAction.refund.REQUEST:
      return {
        ...state,
        refund: {
          loading: true,
          response: undefined
        }
      };
    case walletAction.refund.SUCCESS:
      return {
        ...state,
        refund: {
          ...state.refund,
          loading: false,
          response: res,
          message: { type: 'success', content: res.message }
        }
      };
    case walletAction.refund.FAILURE:
      return {
        ...state,
        refund: {
          ...state.refund,
          loading: false,
          response: action.error,
          message: { type: 'error', content: action.error.message }
        }
      };

    case walletAction.getTrantypesValid.REQUEST:
      return {
        ...state,
        getTrantypesValid: {
          loading: true,
          response: undefined
        }
      };

    case walletAction.getTrantypesValid.SUCCESS:
      return {
        ...state,
        getTrantypesValid: {
          ...state.getTrantypesValid,
          loading: false,
          response: res,
          message: { type: 'success', content: res.message }
        }
      };

    case walletAction.getTrantypesValid.FAILURE:
      return {
        ...state,
        getTrantypesValid: {
          ...state.getTrantypesValid,
          loading: false,
          message: { type: 'error', content: action.error.message }
        }
      };

    // Clear request trantypesvalid message.
    case walletAction.CLEAR_REQUEST_TRAN_TYPE_VALID_MESSAGE:
      return {
        ...state,
        getTrantypesValid: {
          ...state.getTrantypesValid,
          message: { type: null, content: null }
        }
      };

    // Clear request tranrefund message.
    case walletAction.CLEAR_REQUEST_TRAN_REFUND_MESSAGE:
      return {
        ...state,
        refund: {
          response: undefined,
          message: { type: null, content: null }
        }
      };

    default:
      return state;
  }
}

export default walletReducer;
