const { classifiedAction, singleClassifiedActions } = require('redux/actions');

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
  },
  results: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  }
};

function classifiedReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    // GET (districts of a specific city).
    case classifiedAction.getClassifiedByPhoneNumber.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedAction.getClassifiedByPhoneNumber.SUCCESS: {
      return {
        ...state,
        results: res,
        loading: false,
        onDelete: false,
        status: true
      };
    }

    case classified.getClassifiedByPhoneNumber.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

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

    // CLEAN MESSAGE
    case singleClassifiedActions.CLEAN_MESSAGE: {
      return { ...state, open: false, message: { type: null, content: null } };
    }

    default:
      return state;
  }
}

export default classifiedReducer;
