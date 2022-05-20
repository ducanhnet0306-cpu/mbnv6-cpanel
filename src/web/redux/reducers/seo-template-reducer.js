import { addIndex, DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
const { seoTemplateAction, singleSeoActions } = require('redux/actions');

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

const initialState = {
  uploadImage: null,
  seoTemplates: {
    total: 0,
    items: [],
    page: 0,
    pageCount: 0,
    message: { type: null, content: null }
  },
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  addSeoTemplate: { ...apiState },
  getSeoTemplate: { ...apiState },
  putSeoTemplate: { ...apiState },

  pageInitial: {
    seo_pages: [],
    refer_types: []
  },

  getCategoryConfig: {
    ...apiState,
    result: null,
    loading: false
  }
};

function seoTemplateReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  let { response, error } = action;

  switch (action.type) {
    case seoTemplateAction.resetState.type: {
      return initialState;
    }

    case seoTemplateAction.fakeSeoTemplates.type: {
      return {
        ...state,
        seoTemplates: { id: 0 }
      };
    }

    case seoTemplateAction.getSeoTemplates.REQUEST: {
      return {
        ...state,
        loading: true,
        seoTemplates: {
          ...state.seoTemplates,
          items: []
        },
        message: null
      };
    }
    case seoTemplateAction.getSeoTemplates.SUCCESS: {
      let { items, total } = res;
      let pageInfo = getPageInfo(p.offset, p.limit, total);
      addIndex(items, parseInt(p.offset));
      return {
        ...state,
        seoTemplates: {
          ...state.seoTemplates,
          items,
          total: total,

          ...pageInfo
        },
        loading: false,
        onDelete: false
      };
    }
    case seoTemplateAction.getSeoTemplates.FAILURE: {
      return {
        ...initialState,
        pageInitial: {
          ...state.pageInitial
        },
        getCategoryConfig: {
          ...state.getCategoryConfig
        },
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

    // Page Initial.
    case seoTemplateAction.getPageInitial.REQUEST: {
      return {
        ...state,
        pageInitial: {
          ...initialState.pageInitial
        },
        loading: true
      };
    }
    case seoTemplateAction.getPageInitial.SUCCESS: {
      return {
        ...state,
        pageInitial: {
          ...initialState.pageInitial,
          seo_pages: response.seo_pages,
          refer_types: response.refer_types
        },
        loading: false
      };
    }
    case seoTemplateAction.getPageInitial.FAILURE: {
      return {
        ...state,
        pageInitial: {
          ...initialState.pageInitial
        },
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    // CLEAN MESSAGE
    case singleSeoActions.CLEAN_MESSAGE: {
      return { ...state, open: false, message: { type: null, content: null } };
    }

    // addSeoTemplate
    case seoTemplateAction.addSeoTemplate.REQUEST: {
      return {
        ...state,
        addSeoTemplate: { ...apiState, loading: true }
      };
    }

    case seoTemplateAction.addSeoTemplate.SUCCESS: {
      return {
        ...state,
        addSeoTemplate: { ...apiState, result: response }
      };
    }

    case seoTemplateAction.addSeoTemplate.FAILURE: {
      return {
        ...state,
        addSeoTemplate: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getSeoTemplate
    case seoTemplateAction.getSeoTemplate.REQUEST: {
      return {
        ...state,
        getSeoTemplate: { ...apiState, loading: true }
      };
    }

    case seoTemplateAction.getSeoTemplate.SUCCESS: {
      return {
        ...state,
        getSeoTemplate: { ...apiState, result: response },
        seoTemplates: response
      };
    }

    case seoTemplateAction.getSeoTemplate.FAILURE: {
      return {
        ...state,
        getSeoTemplate: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // putSeoTemplate
    case seoTemplateAction.putSeoTemplate.REQUEST: {
      return {
        ...state,
        putSeoTemplate: { ...apiState, loading: true }
      };
    }

    case seoTemplateAction.putSeoTemplate.SUCCESS: {
      return {
        ...state,
        putSeoTemplate: { ...apiState, result: response }
      };
    }

    case seoTemplateAction.putSeoTemplate.FAILURE: {
      return {
        ...state,
        putSeoTemplate: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }
    // GET Category Config.
    case seoTemplateAction.getCategoryConfig.REQUEST: {
      return {
        ...state,
        getCategoryConfig: {
          ...initialState.getCategoryConfig,
          loading: true,
          message: null
        }
      };
    }
    case seoTemplateAction.getCategoryConfig.SUCCESS: {
      return {
        ...state,
        getCategoryConfig: {
          ...initialState.getCategoryConfig,
          result: response,
          message: null
        }
      };
    }
    case seoTemplateAction.getCategoryConfig.FAILURE: {
      return {
        ...state,
        getCategoryConfig: {
          ...initialState.getCategoryConfig,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }
    // GET CategoryConfig.
    default:
      return state;
  }
}

export default seoTemplateReducer;
