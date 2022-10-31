import { paygateAction } from '../actions';
import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

const initialState = {
  /** Map `mbnv6.paygates`. Chỉ dùng trong hóa đơn. 
  Nếu dùng paygate cho giao dịch thì coi `walletPaygateReducer`. */
  paygates: [],
  loading: false,
  message: null,

  modifyWalletPaygate: {
    ...apiState,
    id: undefined
  },

  getWalletPaygate: {
    ...apiState,
    result: {}
  },

  getWalletPaygates: {
    ...apiState,
    source_id: 0,
    status: 1,
    offset: 0,
    results: {
      items: [],
      total: 0,
      page: 0,
      pageCount: 0
    }
  },

  getWalletStaff: {
    ...apiState,
    results: []
  },

  setDisplayWalletPaygate: {
    ...apiState
  },

  onDelete: false,
  onToggle: false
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

    // GET (wallet paygate).
    case paygateAction.getWalletPaygate.REQUEST: {
      return {
        ...state,
        getWalletPaygate: {
          ...state.getWalletPaygate,
          loading: true
        }
      };
    }

    case paygateAction.getWalletPaygate.SUCCESS: {
      return {
        ...state,
        getWalletPaygate: {
          ...apiState,
          result: response
        }
      };
    }

    case paygateAction.getWalletPaygate.FAILURE: {
      return {
        ...state,
        getWalletPaygate: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          result: null
        }
      };
    }

    // GET (wallet paygates).
    case paygateAction.getWalletPaygates.REQUEST: {
      return {
        ...state,
        modifyWalletPaygate: {
          ...apiState,
          id: undefined
        },
        getWalletPaygates: {
          ...state.getWalletPaygates,
          ...apiState,
          loading: true,
          site_id: action.site_id,
          status: action.status,
          offset: action.offset
        }
      };
    }

    case paygateAction.getWalletPaygates.SUCCESS: {
      let { total, items } = response;
      let pageInfo = getPageInfo(p.offset, 20, total);

      addIndex(items, p.offset);

      return {
        ...state,
        getWalletPaygates: {
          ...state.getWalletPaygates,
          loading: false,
          results: {
            items: items,
            total: total,
            ...pageInfo
          }
        }
      };
    }

    case paygateAction.getWalletPaygates.FAILURE: {
      return {
        ...state,
        getWalletPaygates: {
          ...state.getWalletPaygates,
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          results: []
        }
      };
    }

    // GET (wallet staff).
    case paygateAction.getWalletStaff.REQUEST: {
      return {
        ...state,
        getWalletStaff: {
          ...state.getWalletStaff,
          ...apiState,
          loading: true
        }
      };
    }

    case paygateAction.getWalletStaff.SUCCESS: {
      return {
        ...state,
        getWalletStaff: {
          loading: false,
          results: response
        }
      };
    }

    case paygateAction.getWalletStaff.FAILURE: {
      return {
        ...state,
        getWalletStaff: {
          ...state.getWalletStaff,
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          results: []
        }
      };
    }

    // POST (wallet paygate).
    case paygateAction.addWalletPaygate.REQUEST: {
      return {
        ...state,
        modifyWalletPaygate: {
          ...apiState,
          loading: true
        }
      };
    }

    case paygateAction.addWalletPaygate.SUCCESS: {
      return {
        ...state,
        modifyWalletPaygate: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          id: response.id
        }
      };
    }

    case paygateAction.addWalletPaygate.FAILURE: {
      return {
        ...state,
        modifyWalletPaygate: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // PUT (wallet paygate).
    case paygateAction.editWalletPaygate.REQUEST: {
      return {
        ...state,
        modifyWalletPaygate: {
          ...apiState,
          loading: true
        }
      };
    }

    case paygateAction.editWalletPaygate.SUCCESS: {
      delete p.type;

      return {
        ...state,
        modifyWalletPaygate: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        getWalletPaygate: {
          ...apiState,
          result: { ...p }
        },
        onToggle: p.enabled !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case paygateAction.editWalletPaygate.FAILURE: {
      return {
        ...state,
        modifyWalletPaygate: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // PUT (wallet paygate).
    case paygateAction.setDisplayWalletPaygate.REQUEST: {
      return {
        ...state,
        setDisplayWalletPaygate: {
          ...apiState,
          loading: true
        }
      };
    }

    case paygateAction.setDisplayWalletPaygate.SUCCESS: {
      return {
        ...state,
        setDisplayWalletPaygate: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        onToggle: p.is_enabled !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case paygateAction.setDisplayWalletPaygate.FAILURE: {
      return {
        ...state,
        setDisplayWalletPaygate: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // DELETE (wallet paygate).
    case paygateAction.deleteWalletPaygate.REQUEST: {
      return {
        ...state,
        getWalletPaygates: {
          ...state.getWalletPaygates,
          loading: true
        }
      };
    }

    case paygateAction.deleteWalletPaygate.SUCCESS: {
      return {
        ...state,
        getWalletPaygates: {
          ...state.getWalletPaygates,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        onDelete: !state.onDelete
      };
    }

    case paygateAction.deleteWalletPaygate.FAILURE: {
      return {
        ...state,
        getWalletPaygates: {
          ...state.getWalletPaygates,
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        },
        onDelete: !state.onDelete
      };
    }

    default:
      return state;
  }
}
