import { addIndex, getPageInfo } from '../../utils';
import { functionAction, singleFunctionActions } from '../actions';

export const initialState = {
  isFirstLoad: true,
  items: [],
  offset: 0,
  limit: 0,
  page: 0,
  pageCount: 0,
  keyword: '',
  total: 0,
  message: { type: null, content: null },
  open: false
};

function functionReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};
  switch (action.type) {
    // GET: BY ID
    case functionAction.getFunctionById.SUCCESS: {
      return { ...state, item: res, loading: false };
    }

    case functionAction.getFunctionById.REQUEST: {
      return { ...state, loading: true, open: false };
    }

    case functionAction.getFunctionById.FAILURE: {
      return {
        ...initialState,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // GET: ALL
    case functionAction.getFunctions.SUCCESS: {
      const pageInfo = getPageInfo(p.offset, p.limit, res.total);
      const items = res.functions;
      addIndex(items, p.offset);
      return {
        ...state,
        items: [...items],
        ...p,
        ...pageInfo,
        total: res.total,
        loading: false
      };
    }

    case functionAction.getFunctions.REQUEST: {
      return {
        ...state,
        isFirstLoad: false,
        loading: true,
        open: false
      };
    }

    case functionAction.getFunctions.FAILURE: {
      return {
        ...initialState,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // POST
    case functionAction.addFunction.SUCCESS: {
      return {
        ...state,
        open: true,
        message: { type: 'success', content: action.response.message }
      };
    }

    case functionAction.addFunction.REQUEST: {
      return { ...state, ...{ loading: true } };
    }

    case functionAction.addFunction.FAILURE: {
      return {
        ...state,
        ...{ loading: false },
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // PUT
    case functionAction.editFunctionById.SUCCESS: {
      return {
        ...state,
        open: true,
        message: { type: 'success', content: action.response.message }
      };
    }

    case functionAction.editFunctionById.REQUEST: {
      return { ...state, ...{ loading: true } };
    }

    case functionAction.editFunctionById.FAILURE: {
      return {
        ...state,
        ...{ loading: false },
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // DELETE
    case functionAction.deleteFunctionById.SUCCESS: {
      return {
        ...state,
        items: [...state.items.filter(item => item.id != p.id)],
        ...{ loading: false },
        open: true,
        message: { type: 'success', content: action.response.message }
      };
    }

    case functionAction.deleteFunctionById.REQUEST: {
      return { ...state, ...{ loading: true } };
    }

    case functionAction.deleteFunctionById.FAILURE: {
      return {
        ...state,
        ...{ loading: false },
        open: true,
        message: { type: 'error', content: action.error.message }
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
