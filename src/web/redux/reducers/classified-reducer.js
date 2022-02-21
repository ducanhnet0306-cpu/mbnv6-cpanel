const { classifiedAction } = require('redux/actions');

const initialState = {
  getClassifiedNotExpired: {
    loading: false,
    total: undefined,
    error: undefined
  },
  transfer: {
    loading: false,
    response: undefined,
    error: undefined
  }
};

function classifiedReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    case classifiedAction.getClassifiedNotExpired.REQUEST:
      return {
        ...state,
        getClassifiedNotExpired: {
          loading: true,
          total: undefined,
          error: undefined
        }
      };
    case classifiedAction.getClassifiedNotExpired.SUCCESS:
      return {
        ...state,
        getClassifiedNotExpired: {
          ...state.getClassifiedNotExpired,
          loading: false,
          total: res.total
        }
      };
    case classifiedAction.getClassifiedNotExpired.FAILURE:
      return {
        ...state,
        getClassifiedNotExpired: {
          ...state.getClassifiedNotExpired,
          loading: false,
          error: action.error
        }
      };

    case classifiedAction.transfer.REQUEST:
      return {
        ...state,
        transfer: {
          loading: true,
          response: undefined,
          error: undefined
        }
      };
    case classifiedAction.transfer.SUCCESS:
      return {
        ...state,
        transfer: {
          ...state.transfer,
          loading: false,
          response: res
        }
      };
    case classifiedAction.transfer.FAILURE:
      return {
        ...state,
        transfer: {
          ...state.transfer,
          loading: false,
          error: action.error
        }
      };

    default:
      return state;
  }
}

export default classifiedReducer;
