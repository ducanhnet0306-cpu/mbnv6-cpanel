import { depositAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const initialState = {
  loading: false,
  tran: undefined,
  message: DEFAULT_MSG,
  getPaygates: { paygates: [], message: { ...DEFAULT_MSG } },
  getDepositLevel: { depositLevel: {}, message: { ...DEFAULT_MSG } }
};

export default function depositReducer(state = initialState, action) {
  const resp = action.response || {};

  switch (action.type) {
    // Clear deposit.
    case depositAction.CLEAR_DEPOSIT:
      return {
        ...state,
        tran: undefined,
        message: { ...DEFAULT_MSG }
      };

    // Clear message.
    case depositAction.CLEAR_MESSAGE:
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };

    // Cash deposit.
    case depositAction.cashDeposit.REQUEST:
      return {
        ...state,
        loading: true,
        tran: undefined,
        message: { ...DEFAULT_MSG }
      };
    case depositAction.cashDeposit.SUCCESS:
      return {
        ...state,
        loading: false,
        tran: resp
      };
    case depositAction.cashDeposit.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Bank/Wallet deposit dùng chung response.
    case depositAction.bankDeposit.REQUEST:
    case depositAction.walletDeposit.REQUEST:
      return {
        ...state,
        loading: true,
        tran: undefined,
        message: { ...DEFAULT_MSG }
      };
    case depositAction.bankDeposit.SUCCESS:
    case depositAction.walletDeposit.SUCCESS:
      return {
        ...state,
        loading: false,
        tran: resp
      };
    case depositAction.bankDeposit.FAILURE:
    case depositAction.walletDeposit.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Get paygates.
    case depositAction.getPaygates.REQUEST:
      return {
        ...state,
        getPaygates: { paygates: [], message: { ...DEFAULT_MSG } }
      };
    case depositAction.getPaygates.SUCCESS:
      return {
        ...state,
        getPaygates: {
          ...state.getPaygates,
          paygates: resp || []
        }
      };
    case depositAction.getPaygates.FAILURE:
      return {
        ...state,
        getPaygates: {
          ...state.getPaygates,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Get deposit level
    case depositAction.getDepositLevel.REQUEST:
      return {
        ...state,
        getDepositLevel: { depositLevel: {}, message: { ...DEFAULT_MSG } },
        loading: true
      };

    case depositAction.getDepositLevel.SUCCESS:
      return {
        ...state,
        getDepositLevel: { ...state.getDepositLevel, depositLevel: resp },
        loading: false
      };

    case depositAction.getDepositLevel.FAILURE:
      return {
        ...state,
        getDepositLevel: {
          ...state.getDepositLevel,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        },
        loading: false
      };

    default:
      return state;
  }
}
