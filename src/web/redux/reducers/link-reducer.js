import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';
import { linkAction } from '../actions';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

export const initialState = {
  modifyLink: {
    ...apiState,
    id: undefined
  },

  getLinkById: {
    ...apiState,
    result: null
  },

  getLinksByParentId: {
    ...apiState,
    parent_id: 0,
    link_type_id: 1,
    status: 1,
    offset: 0,
    results: {}
  },

  getLinkTypes: {
    ...apiState,
    results: []
  },

  setDisplayLink: {
    ...apiState
  },

  loading: false,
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
        getLinkById: {
          ...state.getLinkById,
          loading: true
        }
      };
    }

    case linkAction.getLinkById.SUCCESS: {
      return {
        ...state,
        getLinkById: {
          ...apiState,
          result: response
        }
      };
    }

    case linkAction.getLinkById.FAILURE: {
      return {
        ...state,
        getLinkById: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          result: null
        }
      };
    }

    // GET (links).
    case linkAction.getLinksByParentId.REQUEST: {
      return {
        ...state,
        modifyLink: {
          ...apiState,
          id: undefined
        },
        getLinksByParentId: {
          ...state.getLinksByParentId,
          ...apiState,
          loading: true,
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
        getLinksByParentId: {
          ...state.getLinksByParentId,
          loading: false,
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
        getLinksByParentId: {
          ...state.getLinksByParentId,
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          results: {}
        }
      };
    }

    // GET (link types).
    case linkAction.getLinkTypes.REQUEST: {
      return {
        ...state,
        getLinkTypes: {
          ...state.getLinkTypes,
          ...apiState,
          loading: true
        }
      };
    }

    case linkAction.getLinkTypes.SUCCESS: {
      return {
        ...state,
        getLinkTypes: {
          loading: false,
          results: response
        }
      };
    }

    case linkAction.getLinkTypes.FAILURE: {
      return {
        ...state,
        getLinkTypes: {
          ...state.getLinkTypes,
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          results: {}
        }
      };
    }

    // POST.
    case linkAction.addLink.REQUEST: {
      return {
        ...state,
        modifyLink: {
          ...apiState,
          loading: true
        }
      };
    }

    case linkAction.addLink.SUCCESS: {
      return {
        ...state,
        modifyLink: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          id: response.id
        }
      };
    }

    case linkAction.addLink.FAILURE: {
      return {
        ...state,
        modifyLink: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // PUT.
    case linkAction.editLink.REQUEST: {
      return {
        ...state,
        modifyLink: {
          ...apiState,
          loading: true
        }
      };
    }

    case linkAction.editLink.SUCCESS: {
      delete p.type;

      return {
        ...state,
        modifyLink: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        getLinkById: {
          ...apiState,
          result: { ...p }
        },
        onToggle: p.publish !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case linkAction.editLink.FAILURE: {
      return {
        ...state,
        modifyLink: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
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
        getLinksByParentId: {
          ...state.getLinksByParentId,
          loading: true
        }
      };
    }

    case linkAction.deleteLink.SUCCESS: {
      return {
        ...state,
        getLinksByParentId: {
          ...state.getLinksByParentId,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        onDelete: !state.onDelete
      };
    }

    case linkAction.deleteLink.FAILURE: {
      return {
        ...state,
        getLinksByParentId: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    default:
      return state;
  }
}

export default linkReducer;
