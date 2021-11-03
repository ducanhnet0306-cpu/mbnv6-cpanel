import { func } from "../actions/function-action";

export const initialState = {
    items: [],
    limit: 0,
    offset: 0,
    keyword: '',
    total: 0
};

function functionReducer(state = initialState, action){
    // console.log(initialState);
    var res = action.response || {}
    var p = action.p || {}
    switch (action.type) {
        //GET
        case func.getAllFunctions.SUCCESS: {
            return {
                ...state, items: [...res.functions], 
                offset: p.offset, 
                limit: p.limit, 
                keyword: p.keyword, 
                total: res.total, 
                ...{loading: false}}
        }

        case func.getAllFunctions.REQUEST: {
            return {...state, ...{loading: true}}
        }

        case func.getAllFunctions.FAILURE: {
            return {...state, ...{loading: false}}
        }

        default:
            return state
    }
}

export default functionReducer;