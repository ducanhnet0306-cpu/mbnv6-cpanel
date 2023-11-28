import { paygateBankAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };
const initialState = {
  loading: false,
  message: null,
  total: 0,
  filterPaygateBanks: { ...apiState },
  updatePaygateBank: { ...apiState },
  deletePaygateBank: { ...apiState },
  refresh: false,
  updateApproved: { ...apiState }
};

export default function paygateBankReducer(state = initialState, action) {
  let { type, error, response, p } = action;

  switch (type) {
    //FILTER
    case paygateBankAction.filterPaygateBank.REQUEST: {
      return {
        ...state,
        loading: true
      };
    }
    case paygateBankAction.filterPaygateBank.SUCCESS: {
      return {
        ...state,
        filterPaygateBanks: { ...apiState, result: response, loading: false },
        loading: false
      };
    }
    case paygateBankAction.filterPaygateBank.FAILURE: {
      return {
        ...state,
        filterPaygateBanks: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error?.message }
        }
      };
    }
    // CLEAN.
    case paygateBankAction.CLEAR_MESSAGE: {
      return {
        ...state,
        message: null,
        filterPaygateBanks: { ...apiState },
        updatePaygateBank: { ...apiState }
      };
    }
    //EDIT
    case paygateBankAction.editPaygateBank.REQUEST: {
      return {
        ...state,
        loading: true,
        updatePaygateBank: { ...apiState, loading: true }
      };
    }
    case paygateBankAction.editPaygateBank.SUCCESS: {
      return {
        ...state,
        loading: false,
        updatePaygateBank: {
          ...apiState,
          loading: false,
          message: {
            type: response.code,
            content: response.message
          }
        },
        refresh: true
      };
    }
    case paygateBankAction.editPaygateBank.FAILURE: {
      return {
        ...state,
        loading: false,
        updatePaygateBank: {
          ...apiState,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        },
        refresh: false
      };
    }
    //GET TOTAL
    case paygateBankAction.getTotalPaygateBank.REQUEST: {
      return {
        ...state,
        loading: true
      };
    }
    case paygateBankAction.getTotalPaygateBank.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        loading: false,
        total: total
      };
    }
    case paygateBankAction.getTotalPaygateBank.FAILURE: {
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, message: error?.message }
      };
    }

    //DETELE
    case paygateBankAction.deletePaygateBank.REQUEST: {
      return {
        ...state,
        loading: true,
        deletePaygateBank: { ...apiState, loading: true }
      };
    }
    case paygateBankAction.deletePaygateBank.SUCCESS: {
      return {
        ...state,
        loading: false,
        deletePaygateBank: {
          ...apiState,
          loading: false,
          message: {
            type: response.code,
            content: response.message
          }
        },
        refresh: true
      };
    }
    case paygateBankAction.deletePaygateBank.FAILURE: {
      return {
        ...state,
        loading: false,
        deletePaygateBank: {
          ...apiState,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        },
        refresh: false
      };
    }
    // Update
    case paygateBankAction.updateApproved.REQUEST: {
      return {
        ...state,
        updateApproved: { ...apiState, loading: true }
      };
    }
    case paygateBankAction.updateApproved.SUCCESS: {
      return {
        ...state,
        updateApproved: {
          ...state.updateApproved,
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: success_response?.message
          }
        }
      };
    }
    case paygateBankAction.updateApproved.FAILURE: {
      return {
        ...state,
        updateApproved: {
          ...state.updateApproved,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }

    case paygateBankAction.CLEAN_MESSAGE_UPDATE_APPROVED: {
      return {
        ...state,
        updateApproved: {
          ...state.updateApproved,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    default:
      return state;
  }
}
