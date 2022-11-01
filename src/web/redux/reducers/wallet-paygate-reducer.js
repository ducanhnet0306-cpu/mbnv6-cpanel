import { walletPaygateAction } from '../actions';
import { MSG_TYPES } from 'utils';
import { resources } from 'resources';

const initialState = {
  /** Map `mbnv6.paygates`. Dùng cho các loại giao dịch. */
  paygates: [],
  paygatesStaffs: [],
  totalDebt: 0,

  loading: false,
  message: null
};

export default function walletPaygateReducer(state = initialState, action) {
  let { type, error, response, p } = action;

  switch (type) {
    case walletPaygateAction.getPaygatesStaffs.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }
    case walletPaygateAction.getPaygatesStaffs.SUCCESS: {
      return {
        ...state,
        paygatesStaffs: [...state.paygatesStaffs, ...response],
        loading: false,
        message: null
      };
    }
    case walletPaygateAction.getPaygatesStaffs.FAILURE: {
      return {
        ...state,
        loading: false,
        paygatesStaffs: [...state.paygatesStaffs],
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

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
    case walletPaygateAction.CLEAR_TOTAL_DEBT: {
      return {
        ...state,
        totalDebt: 0
      };
    }

    case walletPaygateAction.getAllPaygates.REQUEST:
      return {
        ...state,
        paygates: []
      };

    case walletPaygateAction.getAllPaygates.SUCCESS:
      return { ...state, paygates: response };

    default:
      return state;
  }
}
