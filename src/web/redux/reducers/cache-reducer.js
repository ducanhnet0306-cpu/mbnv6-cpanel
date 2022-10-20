import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { cacheAction } from '../actions/cache-action';

export const initialState = {
  result: {},
  total: 0,
  caches: [],
  loading: false,
  open: false,
  onDelete: false,
  message: {
    type: null,
    content: null
  }
};

export default function cacheReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // POST (cache).
    case cacheAction.addCache.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case cacheAction.addCache.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case cacheAction.addCache.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (cache).
    case cacheAction.getCache.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case cacheAction.getCache.SUCCESS: {
      return {
        ...state,
        result: { ...response },
        loading: false
      };
    }

    case cacheAction.getCache.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (totalCaches).
    case cacheAction.getTotalCaches.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case cacheAction.getTotalCaches.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        total: total,
        loading: false
      };
    }

    case cacheAction.getTotalCaches.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (caches).
    case cacheAction.getCaches.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case cacheAction.getCaches.SUCCESS: {
      const { items } = response;
      return {
        ...state,
        caches: items,
        loading: false,
        onDelete: false
      };
    }

    case cacheAction.getCaches.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // PUT (cache).
    case cacheAction.editCache.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case cacheAction.editCache.SUCCESS: {
      return {
        ...state,
        result: { ...p },
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case cacheAction.editCache.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // DELETE (cache).
    case cacheAction.deleteCache.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case cacheAction.deleteCache.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        onDelete: true
      };
    }

    case cacheAction.deleteCache.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // CLEAN.
    case cacheAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        open: false,
        message: { ...DEFAULT_MSG }
      };
    }

    default:
      return state;
  }
}
