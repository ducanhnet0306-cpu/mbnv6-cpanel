import { paymentsStaffAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  step: 0,
  selectionList: [],
  successList: [],
  getInvoicesByPhone: { ...apiState },
  getUserByPhone: { ...apiState }
};

export default function paymentsStaffReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    case paymentsStaffAction.resetState.type: {
      return initialState;
    }

    case paymentsStaffAction.setStep.type: {
      return { ...state, step: p };
    }

    case paymentsStaffAction.setSelectionList.type: {
      return { ...state, selectionList: p };
    }

    case paymentsStaffAction.setSuccessList.type: {
      return { ...state, successList: p };
    }

    // getInvoicesByPhone
    case paymentsStaffAction.getInvoicesByPhone.REQUEST: {
      return {
        ...state,
        getInvoicesByPhone: { ...apiState, loading: true }
      };
    }

    case paymentsStaffAction.getInvoicesByPhone.SUCCESS: {
      const { items = [] } = response;
      return {
        ...state,
        getInvoicesByPhone: { ...apiState, result: items }
      };
    }

    case paymentsStaffAction.getInvoicesByPhone.FAILURE: {
      return {
        ...state,
        getInvoicesByPhone: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getUserByPhone
    case paymentsStaffAction.getUserByPhone.REQUEST: {
      return {
        ...state,
        getUserByPhone: { ...apiState, loading: true }
      };
    }

    case paymentsStaffAction.getUserByPhone.SUCCESS: {
      return {
        ...state,
        getUserByPhone: { ...apiState, result: response }
      };
    }

    case paymentsStaffAction.getUserByPhone.FAILURE: {
      return {
        ...state,
        getUserByPhone: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    default:
      return state;
  }
}
