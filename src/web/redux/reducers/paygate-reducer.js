import { paygateAction } from '../actions';
import { MSG_TYPES } from 'utils';

const initialState = {
  paygates: [
    {
      id: 0,
      name: 'Tất cả'
    }
  ],
  loading: false,
  message: null
};

export default function paygateReducer(state = initialState, action) {
  let { type, error, response, p } = action;

  switch (type) {
    case paygateAction.getPaygates.REQUEST: {
      return {
        ...initialState,
        loading: true,
        message: null
      };
    }
    case paygateAction.getPaygates.SUCCESS: {
      return {
        ...state,
        paygates: [...initialState.paygates, ...response],
        loading: false,
        message: null
      };
    }
    case paygateAction.getPaygates.FAILURE: {
      return {
        ...initialState,
        loading: false,
        paygates: [...initialState.paygates],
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
