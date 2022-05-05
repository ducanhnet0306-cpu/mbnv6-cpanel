import { walletPaygateAction } from '../actions';
import { MSG_TYPES } from 'utils';
import { resources } from 'resources';

const initialState = {
  totalDebt: 0,

  loading: false,
  message: null
};

export default function walletPaygateReducer(state = initialState, action) {
  let { type, error, response, p } = action;

  switch (type) {
    case walletPaygateAction.calculateTotalDebt.REQUEST: {
      return {
        ...state,
        totalDebt: initialState.totalDebt,

        loading: true,
        message: null
      };
    }
    case walletPaygateAction.calculateTotalDebt.SUCCESS: {
      return {
        ...state,
        totalDebt: response.amount,

        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: resources.common.calculateTotalDebtSuccess
        }
      };
    }
    case walletPaygateAction.calculateTotalDebt.FAILURE: {
      return {
        ...state,
        totalDebt: initialState.totalDebt,

        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case walletPaygateAction.CLEAR_MESSAGE: {
      return {
        ...state,
        message: null
      };
    }

    default:
      return state;
  }
}
