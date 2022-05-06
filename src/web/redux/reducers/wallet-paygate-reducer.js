import { walletPaygateAction } from '../actions';
import { MSG_TYPES } from 'utils';

const initialState = {
  paygatesStaffs: [],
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

    default:
      return state;
  }
}
