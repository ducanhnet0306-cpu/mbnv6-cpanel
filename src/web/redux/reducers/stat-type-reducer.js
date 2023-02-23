import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { statTypeAction } from '../actions/stat-type-action';

export const initialState = {
  result: {},
  statTypes: [],
  loading: false,
  deletedSuccess: false,
  addedSuccess: false,
  message: {
    type: null,
    content: null
  }
};

export default function statTypeReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    // POST (statType).
    case statTypeAction.addStatType.REQUEST: {
      return {
        ...state,
        addedSuccess: false,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case statTypeAction.addStatType.SUCCESS: {
      return {
        ...state,
        addedSuccess: true,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case statTypeAction.addStatType.FAILURE: {
      return {
        ...state,
        addedSuccess: false,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (statType).
    case statTypeAction.getStatType.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case statTypeAction.getStatType.SUCCESS: {
      return {
        ...state,
        result: { ...response },
        loading: false
      };
    }

    case statTypeAction.getStatType.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (statTypes).
    case statTypeAction.getStatTypes.REQUEST: {
      return {
        ...state,
        statTypes: [],
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case statTypeAction.getStatTypes.SUCCESS: {
      const { items } = response;
      return {
        ...state,
        statTypes: items,
        loading: false,
        deletedSuccess: false
      };
    }

    case statTypeAction.getStatTypes.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // PUT (statType).
    case statTypeAction.editStatType.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case statTypeAction.editStatType.SUCCESS: {
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case statTypeAction.editStatType.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // DELETE (statType).
    case statTypeAction.deleteStatType.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case statTypeAction.deleteStatType.SUCCESS: {
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        deletedSuccess: true
      };
    }

    case statTypeAction.deleteStatType.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // CLEAN.
    case statTypeAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };
    }

    default:
      return state;
  }
}
