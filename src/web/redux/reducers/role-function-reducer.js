import { roleFunctionAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

export const initialState = {
  addFunctionToRole: {
    ...apiState
  },

  getFunctionsByRoleId: {
    ...apiState,
    results: {
      items: [],
      total: 0,
      page: 0,
      pageCount: 0
    },
    onDelete: false
  }
};

function roleFunctionReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // GET (functions).
    case roleFunctionAction.getFunctionsByRoleId.REQUEST: {
      return {
        ...state,
        getFunctionsByRoleId: {
          ...state.getFunctionsByRoleId,
          ...apiState,
          loading: true
        },
        addFunctionToRole: {
          ...apiState
        }
      };
    }

    case roleFunctionAction.getFunctionsByRoleId.SUCCESS: {
      let { role, total } = response;
      let pageInfo = getPageInfo(p.offset, p.limit, total);

      addIndex(role, p.offset);

      return {
        ...state,
        getFunctionsByRoleId: {
          ...state.getFunctionsByRoleId,
          loading: false,
          results: {
            items: role,
            total: total,
            ...pageInfo
          },
          onDelete: false
        }
      };
    }

    case roleFunctionAction.getFunctionsByRoleId.FAILURE: {
      return {
        ...state,
        getFunctionsByRoleId: {
          ...initialState.getFunctionsByRoleId,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // POST.
    case roleFunctionAction.addFunctionToRole.REQUEST: {
      return {
        ...state,
        addFunctionToRole: {
          ...apiState,
          loading: true
        }
      };
    }

    case roleFunctionAction.addFunctionToRole.SUCCESS: {
      return {
        ...state,
        addFunctionToRole: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        }
      };
    }

    case roleFunctionAction.addFunctionToRole.FAILURE: {
      return {
        ...state,
        addFunctionToRole: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // DELETE.
    case roleFunctionAction.removeFunctionFromRole.REQUEST: {
      return {
        ...state,
        getFunctionsByRoleId: {
          ...state.getFunctionsByRoleId,
          loading: true
        }
      };
    }

    case roleFunctionAction.removeFunctionFromRole.SUCCESS: {
      return {
        ...state,
        getFunctionsByRoleId: {
          ...state.getFunctionsByRoleId,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          onDelete: true
        }
      };
    }

    case roleFunctionAction.removeFunctionFromRole.FAILURE: {
      return {
        ...state,
        getFunctionsByRoleId: {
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

export default roleFunctionReducer;
