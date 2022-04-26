import { messageTypeAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';

const initialState = {
  messageTypes: [],
  loading: false,
  message: {
    type: undefined,
    content: undefined
  }
};

function messageTypeReducer(state = initialState, action) {
  const { type, error, response } = action;
  switch (type) {
    case messageTypeAction.getMessageTypes.REQUEST: {
      return {
        ...state,
        messageTypes: [],
        loading: true,
        message: initialState.message
      };
    }
    case messageTypeAction.getMessageTypes.SUCCESS: {
      return {
        ...state,
        messageTypes: response,
        loading: false,
        message: initialState.message
      };
    }
    case messageTypeAction.getMessageTypes.FAILURE: {
      return {
        ...state,
        messageTypes: [],
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case messageTypeAction.CLEAR_MESSAGE: {
      return {
        ...state,
        message: initialState.message
      };
    }

    default:
      return state;
  }
}

export default messageTypeReducer;
