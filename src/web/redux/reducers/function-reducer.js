import { pageConverter, pageCounter } from "../../utils/pageConverter";

import { func } from "../actions/function-action";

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
        // GET
        case func.getAllFunctions.SUCCESS: {
            let _page = pageConverter(p.offset, p.limit);
            let _items = res.functions.map((item, index) => ({ ...item, index: (_page - 1) * p.limit + index + 1 }))
            return {
                ...state, items: [..._items],
                offset: p.offset,
                limit: p.limit,
                keyword: p.keyword,
                page: _page,
                pageCount: pageCounter(res.total, p.limit),
                total: res.total,
                ...{ loading: false }
            }
        }

        case func.getAllFunctions.REQUEST: {
            return { ...state, ...{ loading: true } }
        }

        case func.getAllFunctions.FAILURE: {
            return { ...initialState, ...{ loading: false }, error: action.error.message }
        }

        // DELETE
        case func.deleteFunctionById.SUCCESS: {
            return { ...initialState, ...{ loading: false }, success: action.response.message }
        }

        case func.deleteFunctionById.REQUEST: {
            return { ...state, ...{ loading: true } }
        }

        case func.deleteFunctionById.FAILURE: {
            return { ...state, ...{ loading: false }, error: action.error.message }
        }

        // CLEAN MESSAGE
        case func.CLEAN_MESSAGE: {
            return { ...state, error: null, success: null }
        }

        default:
            return state
    }
}

export default functionReducer;