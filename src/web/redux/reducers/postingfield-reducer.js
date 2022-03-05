import { postingfieldAction } from 'redux/actions';
import { addIndex } from 'utils';

const initialState = {
  isFirstLoad: true,

  loading: false,
  message: { type: null, content: null },

  postingfields: {
    items: [],
    isReload: false,

    // GET /postingfield's params
    table_name: '',
    group_id: 0,
    sort: ''
  },
  postingfield: { value: {}, _id: 0 }
};

function postingfieldReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    // GET: BY ID
    case postingfieldAction.getPostingfieldById.SUCCESS: {
      return {
        ...state,
        postingfield: { value: res, _id: p.id },
        loading: false
      };
    }

    case postingfieldAction.getPostingfieldById.REQUEST: {
      return { ...state, loading: true, open: false };
    }

    case postingfieldAction.getPostingfieldById.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // GET: ALL
    case postingfieldAction.getPostingfields.SUCCESS: {
      addIndex(res, 0);
      return {
        ...state,
        isFirstLoad: false,
        postingfields: {
          ...state.postingfields,
          items: res,
          ...p
        },
        loading: false,
        message: null
      };
    }

    case postingfieldAction.getPostingfields.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case postingfieldAction.getPostingfields.FAILURE: {
      return {
        ...initialState,
        isFirstLoad: false,
        loading: false,
        message: { type: 'error', content: action.error.message }
      };
    }

    case postingfieldAction.deletePostingfield.REQUEST:
      return {
        ...state,
        loading: true,
        message: null
      };

    case postingfieldAction.deletePostingfield.SUCCESS:
      return {
        ...state,
        postingfields: {
          ...state.postingfields,
          isReload: !state.postingfields.isReload
        },
        message: {
          type: 'success',
          content: res.message
        },
        loading: false
      };

    case postingfieldAction.deletePostingfield.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: 'error',
          content: action.error.message
        }
      };

    case postingfieldAction.editPostingfieldById.REQUEST:
      return {
        ...state,
        loading: true,
        message: null
      };

    case postingfieldAction.editPostingfieldById.SUCCESS:
      return {
        ...state,
        postingfield: { ...state.postingfield, value: { ...p } },
        loading: false,
        message: {
          type: 'success',
          content: res.message
        }
      };

    case postingfieldAction.editPostingfieldById.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: 'error',
          content: action.error.message
        }
      };

    case postingfieldAction.addPostingfield.REQUEST:
      return {
        ...state,
        loading: true,
        message: null
      };

    case postingfieldAction.addPostingfield.SUCCESS:
      return {
        ...state,
        postingfield: { ...state.postingfield, value: { ...p } },
        loading: false,
        message: {
          type: 'success',
          content: res.message
        }
      };

    case postingfieldAction.addPostingfield.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: 'error',
          content: action.error.message
        }
      };

    // CLEAN MESSAGE
    case postingfieldAction.CLEAN_MESSAGE: {
      return { ...state, message: { type: null, content: null } };
    }

    default:
      return state;
  }
}

export default postingfieldReducer;
