import { addIndex, DEFAULT_MSG, getPageInfo, MSG_TYPES } from '../../utils';
import { functionAction, singleFunctionActions } from '../actions';

export const initialState = {
  isFirstLoad: true,

  loading: false,
  message: { ...DEFAULT_MSG },
  open: false,

  func: { value: {}, _id: 0 },

  functions: {
    isReload: false,
    items: [],
    total: 0,

    page: 0,
    pageCount: 0,

    // GET /functions's params
    keyword: '',
    is_active: '',
    offset: 0,
    limit: 20
  },

  roles: {
    items: [],
    page: 0,
    pageCount: 0,
    total: 0,

    // GET /roles/by-function's params
    keyword: '',
    offset: 0,
    limit: 20
  }
};

function functionReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    // GET: BY ID
    case functionAction.getFunction.SUCCESS: {
      return { ...state, func: { value: res, _id: p.id }, loading: false };
    }

    case functionAction.getFunction.REQUEST: {
      return { ...state, loading: true, open: false };
    }

    case functionAction.getFunction.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };
    }

    // GET: ALL
    case functionAction.getFunctions.SUCCESS: {
      const pageInfo = getPageInfo(p.offset, p.limit, res.total);
      const functions = res.functions;
      addIndex(functions, p.offset);
      return {
        ...state,
        isFirstLoad: false,
        functions: {
          ...state.functions,
          items: functions,
          ...p,
          ...pageInfo,
          total: res.total
        },
        loading: false
      };
    }

    case functionAction.getFunctions.REQUEST: {
      return {
        ...state,
        roles: { ...initialState.roles },
        functions: {
          ...state.functions,
          items: [],
          total: 0
        },
        loading: true
      };
    }

    case functionAction.getFunctions.FAILURE: {
      return {
        ...initialState,
        isFirstLoad: false,
        loading: false,
        open: true,
        message: { type: MSG_TYPES, content: action.error?.message }
      };
    }

    // GET: ROLES BY FUNCTIONID
    case functionAction.getRolesByFunctionId.SUCCESS: {
      const pageInfo = getPageInfo(p.offset, p.limit, res.total);
      const roles = res.roles;
      addIndex(roles, p.offset);
      return {
        ...state,
        roles: { items: roles, ...p, ...pageInfo, total: res.total },
        loading: false
      };
    }

    case functionAction.getRolesByFunctionId.REQUEST: {
      return {
        ...state,
        roles: {
          ...state.roles,
          items: [],
          total: 0
        },
        loading: true
      };
    }

    case functionAction.getRolesByFunctionId.FAILURE: {
      return {
        ...initialState,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };
    }

    // POST
    case functionAction.addFunction.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: action.response?.message }
      };
    }

    case functionAction.addFunction.REQUEST: {
      return { ...state, loading: true };
    }

    case functionAction.addFunction.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };
    }

    // PUT
    case functionAction.editFunction.SUCCESS: {
      return {
        ...state,
        func: { ...state.func, value: { ...p } },
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: action.response?.message }
      };
    }

    case functionAction.editFunction.REQUEST: {
      return { ...state, loading: true };
    }

    case functionAction.editFunction.FAILURE: {
      return {
        ...state,
        loading: true,
        open: true,
        message: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };
    }

    // DELETE
    case functionAction.deleteFunction.SUCCESS: {
      const { offset, limit } = state.functions;
      return {
        ...state,
        functions: {
          ...state.functions,
          isReload: !state.functions.isReload,
          offset: state.functions.items.length == 1 ? offset - limit : offset
        },
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: action.response?.message }
      };
    }

    case functionAction.deleteFunction.REQUEST: {
      return {
        ...state,
        loading: true
      };
    }

    case functionAction.deleteFunction.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };
    }

    // CLEAN MESSAGE
    case singleFunctionActions.CLEAN_MESSAGE: {
      return { ...state, open: false, message: { type: null, content: null } };
    }

    default:
      return state;
  }
}

export default functionReducer;
