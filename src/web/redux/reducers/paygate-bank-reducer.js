import { paygateBankAction } from 'redux/actions';
import { resources } from 'resources';
import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };
const initialState = {
  loading: false,
  message: null,
  total: 0,
  filterPaygateBanks: { ...apiState },
  updatePaygateBank: { ...apiState },
  refesh: false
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
        filterPaygateBank: { ...apiState, result: response, loading: false },
        loading: false
      };
    }
    case paygateBankAction.filterPaygateBank.FAILURE: {
      return {
        ...state,
        filterPaygateBank: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error?.message }
        }
      };
    }
    // CLEAN.
    case paygateBankAction.CLEAR_MESSAGE: {
      return {
        ...state,
        loading: false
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
            type: MSG_TYPES.SUCCESS,
            content: resources.common.updateSuccess
          }
        },
        refesh: true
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
        refesh: false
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
