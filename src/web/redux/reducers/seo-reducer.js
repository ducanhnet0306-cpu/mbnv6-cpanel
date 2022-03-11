import { addIndex } from 'utils';
const { seoAction, singleSeoActions } = require('redux/actions');

const initialState = {
  uploadImage: null,
  items: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  }
};

function seoReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    case seoAction.getSeo.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }
    case seoAction.getSeo.SUCCESS: {
      addIndex(res, 0);

      return {
        ...state,
        items: res,
        loading: false,
        onDelete: false
      };
    }
    case seoAction.getSeo.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    //delete
    case seoAction.deleteSeo.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case seoAction.deleteSeo.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        },
        onDelete: true
      };
    }

    case seoAction.deleteSeo.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    case seoAction.addSeo.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case seoAction.addSeo.SUCCESS: {
      return {
        ...state,
        items: res,
        loading: false,
        status: true,
        open: true,
        message: {
          type: 'success',
          content: res.message
        }
      };
    }

    case seoAction.addSeo.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    case seoAction.editSeo.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case seoAction.editSeo.SUCCESS: {
      return {
        ...state,
        items: res,
        loading: false,
        status: true,
        open: true,
        message: {
          type: 'success',
          content: res.message
        }
      };
    }

    case seoAction.editSeo.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    // begin upload image
    case seoAction.uploadImage.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case seoAction.uploadImage.SUCCESS: {
      return {
        ...state,
        uploadImage: res,
        loading: false
      };
    }

    case seoAction.uploadImage.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }
    // end upload image

    // CLEAN MESSAGE
    case singleSeoActions.CLEAN_MESSAGE: {
      return { ...state, open: false, message: { type: null, content: null } };
    }

    default:
      return state;
  }
}

export default seoReducer;
