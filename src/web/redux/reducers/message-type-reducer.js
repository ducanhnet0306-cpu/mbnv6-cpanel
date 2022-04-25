import { messageTypeAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';

const initialState = {
  messageTypes: {
    values: [],
    isLoaded: false
  },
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
        messageTypes: {
          ...initialState.messageTypes
        },
        loading: true,
        message: initialState.message
      };
    }
    case messageTypeAction.getMessageTypes.SUCCESS: {
      return {
        ...state,
        messageTypes: {
          values: response,
          isLoaded: true
        },
        loading: false,
        message: initialState.message
      };
    }
    case messageTypeAction.getMessageTypes.FAILURE: {
      return {
        ...state,
        messageTypes: {
          ...initialState.messageTypes,
          isLoaded: true
        },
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

    case messageTypeAction.CLEAR_DATA: {
      return {
        ...state,
        messageTypes: {
          ...initialState.messageTypes
        }
      };
    }

    default:
      return state;
  }
}

export default messageTypeReducer;
