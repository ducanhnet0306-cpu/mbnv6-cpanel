import { addIndex, DEFAULT_MSG, MSG_TYPES } from 'utils';
const { classifiedAction, singleClassifiedActions } = require('redux/actions');

// Dữ liệu mặc định, tách ra biến riêng để khi reset
// sử dụng lại cho tiện.
const getClassifiedNotExpired = {
  loading: false,
  total: undefined,
  message: { ...DEFAULT_MSG }
};
const initialState = {
  result: {},
  getClassifiedNotExpired,
  results: [],
  loading: false,
  open: false,
  message: { type: null, content: null },
  items: []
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

    // Thống kê số tin chưa quá hạn theo user.
    case classifiedAction.getClassifiedNotExpired.REQUEST:
      return {
        ...state,
        getClassifiedNotExpired: { ...getClassifiedNotExpired }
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
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear data của transfer.
    case classifiedAction.CLEAR_TRANSFER:
      return {
        ...state,
        getClassifiedNotExpired: { ...getClassifiedNotExpired }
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
