import { addIndex } from 'utils';
const { seoTemplateAction, singleSeoActions } = require('redux/actions');

const initialState = {
  uploadImage: null,
  seoTemplates: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  }
};

function seoTemplateReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    case seoTemplateAction.getSeoTemplates.REQUEST: {
      return {
        ...state,
        loading: true,
        seoTemplates: [],
        message: null
      };
    }
    case seoTemplateAction.getSeoTemplates.SUCCESS: {
      addIndex(res, 0);

      return {
        ...state,
        seoTemplates: res.items,
        loading: false,
        onDelete: false
      };
    }
    case seoTemplateAction.getSeoTemplates.FAILURE: {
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
    case seoTemplateAction.deleteSeoTemplate.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case seoTemplateAction.deleteSeoTemplate.SUCCESS: {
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

    case seoTemplateAction.deleteSeoTemplate.FAILURE: {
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

    case seoTemplateAction.addSeo.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case seoTemplateAction.addSeo.SUCCESS: {
      return {
        ...state,
        seos: res,
        loading: false,
        status: true,
        open: true,
        message: {
          type: 'success',
          content: res.message
        }
      };
    }

    case seoTemplateAction.addSeo.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    case seoTemplateAction.editSeo.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case seoTemplateAction.editSeo.SUCCESS: {
      return {
        ...state,
        seos: res,
        loading: false,
        status: true,
        open: true,
        message: {
          type: 'success',
          content: res.message
        }
      };
    }

    case seoTemplateAction.editSeo.FAILURE: {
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
    case seoTemplateAction.uploadImage.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case seoTemplateAction.uploadImage.SUCCESS: {
      return {
        ...state,
        uploadImage: res,
        loading: false
      };
    }

    case seoTemplateAction.uploadImage.FAILURE: {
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

export default seoTemplateReducer;
