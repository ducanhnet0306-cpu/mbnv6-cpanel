import { messageAction } from 'redux/actions/message-action';
import { resources } from 'resources';
import { getPageInfo, addIndex, MSG_TYPES } from 'utils';

const initialState = {
  messages: {
    items: [],
    total: 0,

    // pageInfo
    page: 0,
    pageCount: 0
  },

  messageById: undefined,
  refesh: false,
  loading: false,
  message: {
    type: undefined,
    content: undefined
  }
};

function messageReducer(state = initialState, action) {
  const { type, error, response, p } = action;

  switch (type) {
    case messageAction.getMessages.REQUEST: {
      return {
        ...state,
        messages: initialState.messages,
        refesh: false,
        loading: true,
        message: initialState.message
      };
    }

    case messageAction.getMessages.SUCCESS: {
      let { items, total } = response;

      let pageInfo = getPageInfo(p.offset, p.limit, total);
      addIndex(items, parseInt(p.offset));

      return {
        ...state,
        messages: {
          items: items,
          total: total,

          ...pageInfo
        },
        loading: false,
        message: initialState.message
      };
    }

    case messageAction.getMessages.FAILURE: {
      return {
        ...state,
        messages: initialState.messages,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case messageAction.getMessage.REQUEST: {
      return {
        ...state,
        messageById: initialState.messageById,
        loading: true,
        message: initialState.message
      };
    }

    case messageAction.getMessage.SUCCESS: {
      return {
        ...state,
        messageById: response,
        loading: false,
        message: initialState.message
      };
    }

    case messageAction.getMessage.FAILURE: {
      return {
        ...state,
        messageById: initialState.messageById,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case messageAction.enableMessage.REQUEST: {
      return {
        ...state,
        loading: true,
        message: initialState.message
      };
    }

    case messageAction.enableMessage.SUCCESS: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        },
        refesh: true
      };
    }

    case messageAction.enableMessage.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case messageAction.createMessage.REQUEST: {
      return {
        ...state,
        message: initialState.message
      };
    }

    case messageAction.createMessage.SUCCESS: {
      return {
        ...state,
        refesh: true,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    }

    case messageAction.createMessage.FAILURE: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case messageAction.updateMessage.REQUEST: {
      return {
        ...state,
        message: initialState.message
      };
    }

    case messageAction.updateMessage.SUCCESS: {
      return {
        ...state,
        refesh: true,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    }

    case messageAction.updateMessage.FAILURE: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case messageAction.deleteMessage.REQUEST: {
      return {
        ...state,
        loading: true,
        message: initialState.message
      };
    }

    case messageAction.deleteMessage.SUCCESS: {
      return {
        ...state,
        refesh: true,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    }

    case messageAction.CLEAR_MESSAGE: {
      return {
        ...state,
        message: initialState.message
      };
    }

    default:
      return state;
  }
}

export default messageReducer;
