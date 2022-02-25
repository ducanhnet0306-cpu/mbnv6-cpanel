import { walletAction } from 'redux/actions';

const initialState = {
  getTrantypes: {
    loading: false,
    response: undefined
  },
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
    case walletAction.getTrantypes.REQUEST:
      return {
        ...state,
        getTrantypes: {
          loading: true,
          response: undefined
        }
      };
    case walletAction.getTrantypes.SUCCESS:
      return {
        ...state,
        getTrantypes: {
          ...state.getTrantypes,
          loading: false,
          response: res.filter(item => item.id < 10)
        }
      };
    case walletAction.getTrantypes.FAILURE:
      return {
        ...state,
        getTrantypes: {
          ...state.getTrantypes,
          loading: false
        }
      };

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

    default:
      return state;
  }
}

export default walletReducer;
