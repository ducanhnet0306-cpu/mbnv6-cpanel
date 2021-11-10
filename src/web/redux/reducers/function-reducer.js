import { getPageInfo, addIndex } from "../../utils";

import { functionAction } from "../actions";

export const initialState = {
  items: [],
  offset: 0,
  limit: 0,
  page: 0,
  pageCount: 0,
  keyword: '',
  total: 0,
  error: null,
};
function functionReducer(state = initialState, action) {
  let res = action.response || {}
  let p = action.p || {}
  switch (action.type) {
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
      }
    }

    case functionAction.getFunctions.REQUEST: {
      return { ...state, loading: true }
    }

    case functionAction.getFunctions.FAILURE: {
      return { ...initialState, loading: false, error: action.error.message }
    }

    // DELETE
    case functionAction.deleteFunctionById.SUCCESS: {
      return { ...initialState, ...{ loading: false }, success: action.response.message }
    }

    case functionAction.deleteFunctionById.REQUEST: {
      return { ...state, ...{ loading: true } }
    }

    case functionAction.deleteFunctionById.FAILURE: {
      return { ...state, ...{ loading: false }, error: action.error.message }
    }

    // CLEAN MESSAGE
    case functionAction.CLEAN_MESSAGE: {
      return { ...state, error: null, success: null }
    }

    default:
      return state
  }
}

export default functionReducer;