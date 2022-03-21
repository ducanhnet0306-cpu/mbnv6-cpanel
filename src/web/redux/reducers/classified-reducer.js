import { addIndex } from 'utils';
const { classifiedAction, singleClassifiedActions } = require('redux/actions');

const initialState = {
  result: {},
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
  },
  items: [],
  nDelete: false
};

function classifiedReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    // GET CLASSIFIED BY PHONE.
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
        status: true
      };
    }

    case classifiedAction.getClassifiedByPhoneNumber.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: 'Không tìm thấy thông tin!'
        }
      };
    }
    // Undelete Classifieds.
    case classifiedAction.undoClassifieds.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedAction.undoClassifieds.SUCCESS: {
      return {
        ...state,
        result: { ...p },
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: res.message
        }
      };
    }

    case classifiedAction.undoClassifieds.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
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

    case classifiedAction.getClassifieds.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }
    case classifiedAction.getClassifieds.SUCCESS: {
      addIndex(res, 0);

      return {
        ...state,
        items: res,
        loading: false,
        onDelete: false
      };
    }
    case classifiedAction.getClassifieds.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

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

    case classifiedAction.restoreClassified.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedAction.restoreClassified.SUCCESS: {
      return {
        ...state,
        results: res,
        loading: false,
        status: true,
        open: true,
        message: {
          type: 'success',
          content: 'Phục hồi tin thành công'
        }
      };
    }

    case classifiedAction.restoreClassified.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: 'Phục hồi tin thất bại'
        }
      };
    }

    // CLEAN MESSAGE
    case singleClassifiedActions.CLEAN_MESSAGE: {
      return { ...state, open: false, message: { type: null, content: null } };
    }

    default:
      return state;
  }
}

export default classifiedReducer;
