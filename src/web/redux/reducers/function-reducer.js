import { addIndex, getPageInfo } from '../../utils';
import { functionAction, singleFunctionActions } from '../actions';

export const initialState = {
  isFirstLoad: true,
  _items: [],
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
    // GET
    case functionAction.getFunctions.SUCCESS: {
      const pageInfo = getPageInfo(p.offset, p.limit, res.total);
      const items = res.functions;
      addIndex(items, p.offset);
      return {
        ...state,
        items: [...items],
        _items: [...items],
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

    // DELETE
    case functionAction.deleteFunctionById.SUCCESS: {
      return {
        ...state,
        _items: [...state._items.filter(item => item.id != p.id)],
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

    // FILTER
    case singleFunctionActions.IS_ACTIVE: {
      switch (p.is_active) {
        case '': {
          return { ...state, items: [...state._items] };
        }

        case 'true': {
          let _temp = [...state._items];
          _temp = _temp.filter(item => item.is_active);
          return { ...state, items: [..._temp] };
        }

        case 'false': {
          let _temp = [...state._items];
          _temp = _temp.filter(item => !item.is_active);
          return { ...state, items: [..._temp] };
        }

        default:
          return state;
      }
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
