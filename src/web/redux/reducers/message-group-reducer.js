import { messageGroupAction } from 'redux/actions/message-group-action';
import { resources } from 'resources';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const initialState = {
  messageGroups: [],
  total: 0,
  refesh: false,
  loading: false,
  createMessageGroup: false,
  updateMessageTypeIdsMessageGroup: false,
  updateMessageGroup: false,
  message: { ...DEFAULT_MSG }
};

export default function messageGroupReducer(state = initialState, action) {
  let { type, error, response, p } = action;
  switch (type) {
    // GET (message groups)
    case messageGroupAction.getMessageGroups.REQUEST: {
      return {
        ...state,
        messageGroups: initialState.messageGroups,
        refesh: false,
        loading: true,
        message: initialState.message
      };
    }

    case messageGroupAction.getMessageGroups.SUCCESS: {
      let { items } = response;
      const messageGroupsList = items.map((messageGroup, index) => ({
        ...messageGroup,
        index: p.offset + index + 1
      }));

      return {
        ...state,
        messageGroups: messageGroupsList,
        loading: false
      };
    }

    case messageGroupAction.getMessageGroups.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (total message group)
    case messageGroupAction.getTotalMessageGroups.REQUEST:
      return {
        ...state
      };

    case messageGroupAction.getTotalMessageGroups.SUCCESS:
      const { total } = response;
      return {
        ...state,
        total: total
      };

    case messageGroupAction.getTotalMessageGroups.FAILURE:
      return {
        ...state
      };

    // POST (message group)
    case messageGroupAction.createMessageGroup.REQUEST: {
      return {
        ...state,
        createMessageGroup: false,
        message: initialState.message
      };
    }

    case messageGroupAction.createMessageGroup.SUCCESS: {
      return {
        ...state,
        refesh: true,
        createMessageGroup: true,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response?.message
        }
      };
    }

    case messageGroupAction.createMessageGroup.FAILURE: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // PUT (update message type ids of message group)
    case messageGroupAction.updateMessageTypeIdsMessageGroup.REQUEST: {
      return {
        ...state,
        updateMessageTypeIdsMessageGroup: false,
        message: initialState.message
      };
    }

    case messageGroupAction.updateMessageTypeIdsMessageGroup.SUCCESS: {
      return {
        ...state,
        refesh: true,
        updateMessageTypeIdsMessageGroup: true,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response?.message
        }
      };
    }

    case messageGroupAction.updateMessageTypeIdsMessageGroup.FAILURE: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // PUT (update message group)
    case messageGroupAction.updateMessageGroup.REQUEST: {
      return {
        ...state,
        updateMessageGroup: false,
        message: initialState.message
      };
    }

    case messageGroupAction.updateMessageGroup.SUCCESS: {
      return {
        ...state,
        refesh: true,
        updateMessageGroup: true,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response?.message
        }
      };
    }

    case messageGroupAction.updateMessageGroup.FAILURE: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // DELETE (message group)
    case messageGroupAction.deleteMessageGroup.REQUEST: {
      return {
        ...state,
        loading: true,
        message: initialState.message
      };
    }

    case messageGroupAction.deleteMessageGroup.SUCCESS: {
      return {
        ...state,
        refesh: true,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response?.message
        }
      };
    }

    case messageGroupAction.CLEAR_MESSAGE: {
      return {
        ...state,
        message: initialState.message
      };
    }

    default:
      return state;
  }
}
