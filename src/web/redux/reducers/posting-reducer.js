import { postingAction } from 'redux/actions';

const initialState = {
  loading: false,
  message: { type: null, content: null },
  postingGroups: {
    response: undefined
  }
};

function postingReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    // GET: ALL
    case postingAction.getPostingGroups.SUCCESS: {
      return {
        ...state,
        postingGroups: {
          ...state.postingGroups,
          response: [{ id: 0, name: 'Tất cả' }, ...res]
        },
        loading: false,
        message: null
      };
    }

    case postingAction.getPostingGroups.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case postingAction.getPostingGroups.FAILURE: {
      return {
        ...initialState,
        loading: false,
        message: { type: 'error', content: action.error.message }
      };
    }

    // CLEAN MESSAGE
    case postingAction.CLEAN_MESSAGE: {
      return { ...state, message: { type: null, content: null } };
    }

    default:
      return state;
  }
}

export default postingReducer;
