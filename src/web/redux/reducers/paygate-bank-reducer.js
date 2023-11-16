import { paygateBankAction } from 'redux/actions';
import { resources } from 'resources';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };
const initialState = {
  loading: false,
  message: null,
  total: 0,
  filterPaygateBanks: { ...apiState },
  updatePaygateBank: { ...apiState },
  refresh: false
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

    default:
      return state;
  }
}
