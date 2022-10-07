import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';
import { linkAction } from '../actions';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

export const initialState = {
  ...apiState,

  modifyLink: {
    id: undefined
  },

  getLinkById: {
    result: null
  },

  getLinksByParentId: {
    parent_id: 0,
    link_type_id: 1,
    status: 1,
    offset: 0,
    results: {}
  },

  getLinkTypes: {
    results: []
  },

  setDisplayLink: {
    ...apiState
  },

  getLinkConfig: {
    loading: false,
    getLinkConfig: undefined,
    message: { type: null, content: null }
  },

  onDelete: false,
  onToggle: false
};

function linkReducer(state = initialState, action) {
  const { type, error, response, p } = action;

  switch (type) {
    // GET (link).
    case linkAction.getLinkById.REQUEST: {
      return {
        ...state,
        ...apiState,
        loading: true,
        getLinkById: {
          ...state.getLinkById
        }
      };
    }

    case linkAction.getLinkById.SUCCESS: {
      return {
        ...state,
        getLinkById: {
          result: response
        }
      };
    }

    case linkAction.getLinkById.FAILURE: {
      return {
        ...state,
        ...apiState,
        message: { type: MSG_TYPES.ERROR, content: error.message },
        getLinkById: {
          result: null
        }
      };
    }

    case linkAction.getLinkConfig.REQUEST: {
      return {
        ...state,
        getLinkConfig: {
          ...state.getLinkConfig,
          loading: true,
          getLinkConfig: undefined
        }
      };
    }

    case linkAction.getLinkConfig.SUCCESS: {
      return {
        ...state,
        getLinkConfig: {
          ...state.getLinkConfig,
          loading: false,
          getLinkConfig: response
        }
      };
    }

    case linkAction.getLinkConfig.FAILURE: {
      return {
        ...state,
        getLinkConfig: {
          ...state.getLinkConfig,
          loading: false,
          message: { type: 'error', content: error.message }
        }
      };
    }

    // GET (links).
    case linkAction.getLinksByParentId.REQUEST: {
      return {
        ...state,
        ...apiState,
        loading: true,
        modifyLink: {
          id: undefined
        },
        getLinksByParentId: {
          ...state.getLinksByParentId,
          parent_id: action.id || 0,
          link_type_id: action.link_type_id,
          status: action.status,
          offset: action.offset
        }
      };
    }

    case linkAction.getLinksByParentId.SUCCESS: {
      let { total, items } = response;
      let pageInfo = getPageInfo(p.offset, 20, total);

      addIndex(items, p.offset);

      return {
        ...state,
        ...apiState,
        loading: false,
        getLinksByParentId: {
          ...state.getLinksByParentId,
          results: {
            items: items,
            total: total,
            ...pageInfo
          }
        }
      };
    }

    case linkAction.getLinksByParentId.FAILURE: {
      return {
        ...state,
        ...apiState,
        message: { type: MSG_TYPES.ERROR, content: error.message },
        getLinksByParentId: {
          ...state.getLinksByParentId,
          results: {}
        }
      };
    }

    // GET (link types).
    case linkAction.getLinkTypes.REQUEST: {
      return {
        ...state,
        ...apiState,
        loading: true,
        getLinkTypes: {
          ...state.getLinkTypes,
          loading: true
        }
      };
    }

    case linkAction.getLinkTypes.SUCCESS: {
      return {
        ...state,
        loading: false,
        getLinkTypes: {
          results: response
        }
      };
    }

    case linkAction.getLinkTypes.FAILURE: {
      return {
        ...state,
        ...apiState,
        message: { type: MSG_TYPES.ERROR, content: error.message },
        getLinkTypes: {
          ...state.getLinkTypes,
          results: {}
        }
      };
    }

    // POST.
    case linkAction.addLink.REQUEST: {
      return {
        ...state,
        ...apiState,
        loading: true
      };
    }

    case linkAction.addLink.SUCCESS: {
      return {
        ...state,
        ...apiState,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    }

    case linkAction.addLink.FAILURE: {
      return {
        ...state,
        ...apiState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    // POST.
    case linkAction.loadLinkCache.REQUEST: {
      return {
        ...state,
        ...apiState
      };
    }

    case linkAction.loadLinkCache.SUCCESS: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: 'Áp dụng thành công'
        }
      };
    }

    case linkAction.loadLinkCache.SUCCESS: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    // PUT.
    case linkAction.editLink.REQUEST: {
      return {
        ...state,
        ...apiState,
        loading: true
      };
    }

    case linkAction.editLink.SUCCESS: {
      delete p.type;

      return {
        ...state,
        ...apiState,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        },
        getLinkById: {
          result: { ...p }
        },
        onToggle: p.publish !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case linkAction.editLink.FAILURE: {
      return {
        ...state,
        ...apiState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    // PUT.
    case linkAction.setDisplayLink.REQUEST: {
      return {
        ...state,
        setDisplayLink: {
          ...apiState,
          loading: true
        }
      };
    }

    case linkAction.setDisplayLink.SUCCESS: {
      return {
        ...state,
        setDisplayLink: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        onToggle: p.publish !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case linkAction.setDisplayLink.FAILURE: {
      return {
        ...state,
        setDisplayLink: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // DELETE.
    case linkAction.deleteLink.REQUEST: {
      return {
        ...state,
        loading: true
      };
    }

    case linkAction.deleteLink.SUCCESS: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        },
        onDelete: !state.onDelete
      };
    }

    case linkAction.deleteLink.FAILURE: {
      return {
        ...state,
        ...apiState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case linkAction.LINK_CLEAN_MESSAGES: {
      return {
        ...state,
        ...apiState,
        setDisplayLink: {
          ...apiState
        }
      };
    }

    default:
      return state;
  }
}

export default linkReducer;
