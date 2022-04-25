import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';
import { wordBlackListAction } from '../actions';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

export const initialState = {
  addBlackListWord: {
    ...apiState,
    id: undefined
  },

  editBlackListWord: {
    ...apiState
  },

  getBlackListWordById: {
    ...apiState,
    result: null
  },

  getWordBlackList: {
    ...apiState,
    results: [],
    onDelete: false
  }
};

function wordBlackListReducer(state = initialState, action) {
  const { type, error, response, p } = action;

  switch (type) {
    // GET (black list word).
    case wordBlackListAction.getBlackListWordById.REQUEST: {
      return {
        ...state,
        getBlackListWordById: {
          ...state.getBlackListWordById,
          loading: true
        }
      };
    }

    case wordBlackListAction.getBlackListWordById.SUCCESS: {
      return {
        ...state,
        getBlackListWordById: {
          ...apiState,
          result: response
        }
      };
    }

    case wordBlackListAction.getBlackListWordById.FAILURE: {
      return {
        ...state,
        getBlackListWordById: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message },
          result: null
        }
      };
    }

    // GET (word black list).
    case wordBlackListAction.getWordBlackList.REQUEST: {
      return {
        ...state,
        addBlackListWord: {
          ...apiState,
          id: undefined
        },
        editBlackListWord: {
          ...apiState
        },
        getWordBlackList: {
          ...state.getWordBlackList,
          ...apiState,
          loading: true
        }
      };
    }

    case wordBlackListAction.getWordBlackList.SUCCESS: {
      let { total, items } = response;
      let pageInfo = getPageInfo(p.offset, p.limit, total);

      addIndex(items, p.offset);

      return {
        ...state,
        getWordBlackList: {
          ...state.getWordBlackList,
          loading: false,
          results: {
            items: items,
            total: total,
            ...pageInfo
          },
          onDelete: false
        }
      };
    }

    case wordBlackListAction.getWordBlackList.FAILURE: {
      return {
        ...state,
        getWordBlackList: {
          ...state.getWordBlackList,
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          results: {}
        }
      };
    }

    // POST.
    case wordBlackListAction.addBlackListWord.REQUEST: {
      return {
        ...state,
        addBlackListWord: {
          ...apiState,
          loading: true
        }
      };
    }

    case wordBlackListAction.addBlackListWord.SUCCESS: {
      return {
        ...state,
        addBlackListWord: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          id: response.id
        }
      };
    }

    case wordBlackListAction.addBlackListWord.FAILURE: {
      return {
        ...state,
        addBlackListWord: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // PUT.
    case wordBlackListAction.editBlackListWord.REQUEST: {
      return {
        ...state,
        editBlackListWord: {
          ...apiState,
          loading: true
        }
      };
    }

    case wordBlackListAction.editBlackListWord.SUCCESS: {
      delete p.type;

      return {
        ...state,
        editBlackListWord: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        getBlackListWordById: {
          ...apiState,
          result: { ...p }
        }
      };
    }

    case wordBlackListAction.editBlackListWord.FAILURE: {
      return {
        ...state,
        editBlackListWord: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // DELETE.
    case wordBlackListAction.deleteBlackListWord.REQUEST: {
      return {
        ...state,
        getWordBlackList: {
          ...state.getWordBlackList,
          loading: true
        }
      };
    }

    case wordBlackListAction.deleteBlackListWord.SUCCESS: {
      return {
        ...state,
        getWordBlackList: {
          ...state.getWordBlackList,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          onDelete: true
        }
      };
    }

    case wordBlackListAction.deleteBlackListWord.FAILURE: {
      return {
        ...state,
        getWordBlackList: {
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

export default wordBlackListReducer;
