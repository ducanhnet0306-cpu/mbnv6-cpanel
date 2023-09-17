import { addIndex, DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
const { seoAction, singleSeoActions } = require('redux/actions');

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

const initialState = {
  uploadImage: null,
  seos: {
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
  addSeo: { ...apiState },
  getSeo: { ...apiState },
  putSeo: { ...apiState },

  pageInitial: {
    seo_pages: [],
    refer_types: []
  },

  putSeoApprove: { ...DEFAULT_MSG },

  getCategoryConfig: {
    ...apiState,
    result: null,
    loading: false
  },
  onDelete: false,
  publish: { message: { ...DEFAULT_MSG }, loading: false },
  getSeoTags: { loading: false, seoTags: [], message: { ...DEFAULT_MSG } },
  addSeoTag: { loading: false, message: { ...DEFAULT_MSG } },
  applySeo: { loading: false, message: { ...DEFAULT_MSG } },
  getSeoExportStatus: {
    loading: false,
    exportStatus: -1,
    message: { ...DEFAULT_MSG }
  },
  exportSeoData: { loading: false, message: { ...DEFAULT_MSG } }
};

function seoReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  let { response, error } = action;

  switch (action.type) {
    case seoAction.resetState.type: {
      return initialState;
    }

    case seoAction.getSeos.REQUEST: {
      return {
        ...state,
        loading: true,
        seos: {
          ...state.seos,
          items: []
        },
        message: null
      };
    }
    case seoAction.getSeos.SUCCESS: {
      let { items, total } = res;
      let pageInfo = getPageInfo(p.offset, p.limit, total);
      addIndex(items, parseInt(p.offset));

      return {
        ...state,
        seos: {
          ...state.seos,
          items,
          total: total,

          ...pageInfo
        },
        loading: false,
        onDelete: false
      };
    }
    case seoAction.getSeos.FAILURE: {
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

    // Page Initial.
    case seoAction.getPageInitial.REQUEST: {
      return {
        ...state,
        pageInitial: {
          ...initialState.pageInitial
        },
        loading: true
      };
    }
    case seoAction.getPageInitial.SUCCESS: {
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
    case seoAction.getPageInitial.FAILURE: {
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
      return {
        ...state,
        open: false,
        message: { type: null, content: null },
        exportSeoData: { message: { ...DEFAULT_MSG } }
      };
    }

    // addSeo
    case seoAction.addSeo.REQUEST: {
      return {
        ...state,
        addSeo: { ...apiState, loading: true }
      };
    }

    case seoAction.addSeo.SUCCESS: {
      return {
        ...state,
        addSeo: {
          ...apiState,
          // Do api add seo k trả về message nên cần thêm như v.
          message: { type: MSG_TYPES.SUCCESS, content: 'Thêm mới thành công' },
          result: response
        }
      };
    }

    case seoAction.addSeo.FAILURE: {
      return {
        ...state,
        addSeo: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };
    }

    // getSeo
    case seoAction.getSeo.REQUEST: {
      return {
        ...state,
        getSeo: { ...apiState, loading: true }
      };
    }

    case seoAction.getSeo.SUCCESS: {
      return {
        ...state,
        getSeo: { ...apiState, result: response }
      };
    }

    case seoAction.getSeo.FAILURE: {
      return {
        ...state,
        getSeo: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // putSeo
    case seoAction.putSeo.REQUEST: {
      return {
        ...state,
        putSeo: { ...apiState, loading: true }
      };
    }

    case seoAction.putSeo.SUCCESS: {
      return {
        ...state,
        putSeo: {
          ...apiState,
          // Do api update seo k trả về message nên cần thêm như v.
          message: { type: MSG_TYPES.SUCCESS, content: 'Cập nhật thành công' },
          result: response
        }
      };
    }

    case seoAction.putSeo.FAILURE: {
      return {
        ...state,
        putSeo: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };
    }
    // GET Category Config.
    case seoAction.getCategoryConfig.REQUEST: {
      return {
        ...state,
        getCategoryConfig: {
          ...initialState.getCategoryConfig,
          loading: true,
          message: null
        }
      };
    }
    case seoAction.getCategoryConfig.SUCCESS: {
      return {
        ...state,
        getCategoryConfig: {
          ...initialState.getCategoryConfig,
          result: response,
          message: null
        }
      };
    }
    case seoAction.getCategoryConfig.FAILURE: {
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

    case seoAction.putSeoApprove.REQUEST:
      return { ...state, putSeoApprove: { ...DEFAULT_MSG } };

    case seoAction.putSeoApprove.SUCCESS:
      return {
        ...state,
        putSeoApprove: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case seoAction.putSeoApprove.FAILURE:
      return {
        ...state,
        putSeoApprove: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // GET CategoryConfig.

    // Publish.
    case seoAction.publish.REQUEST:
      return {
        ...state,
        publish: { message: { ...DEFAULT_MSG }, loading: true }
      };
    case seoAction.publish.SUCCESS:
      return {
        ...state,
        publish: {
          message: { type: MSG_TYPES.SUCCESS, content: response.message },
          loading: false
        }
      };
    case seoAction.publish.FAILURE:
      return {
        ...state,
        publish: {
          message: { type: MSG_TYPES.ERROR, content: error?.message },
          loading: false
        }
      };

    case seoAction.RESET_STATE_LIST_PAGE:
      return {
        ...state,
        publish: { message: { ...DEFAULT_MSG }, loading: false },
        addSeoTag: { loading: false, message: { ...DEFAULT_MSG } },
        applySeo: { loading: false, message: { ...DEFAULT_MSG } }
      };

    case seoAction.RESET_ADD_UPDATE_PAGE:
      return {
        ...state,
        addSeo: { ...apiState },
        putSeo: { ...apiState }
      };

    case seoAction.getSeoTags.REQUEST:
      return {
        ...state,
        getSeoTags: { loading: true, seoTags: [], message: { ...DEFAULT_MSG } }
      };

    case seoAction.getSeoTags.SUCCESS:
      return {
        ...state,
        getSeoTags: { ...state.getSeoTags, loading: false, seoTags: response }
      };

    case seoAction.getSeoTags.FAILURE:
      return {
        ...state,
        getSeoTags: {
          ...state.getSeoTags,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    case seoAction.addSeoTag.REQUEST:
      return {
        ...state,
        addSeoTag: { loading: true, message: { ...DEFAULT_MSG } }
      };

    case seoAction.addSeoTag.SUCCESS:
      return {
        ...state,
        addSeoTag: {
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: 'Thêm mới seo tag thành công'
          }
        }
      };

    case seoAction.addSeoTag.FAILURE:
      return {
        ...state,
        addSeoTag: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    case seoAction.CLEAR_GET_SEO_MESSAGE:
      return {
        ...state,
        getSeo: {
          ...state.getSeo,
          message: { ...DEFAULT_MSG }
        }
      };

    case seoAction.applySeo.REQUEST:
      return {
        ...state,
        applySeo: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case seoAction.applySeo.SUCCESS:
      return {
        ...state,
        applySeo: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case seoAction.applySeo.FAILURE:
      return {
        ...state,
        applySeo: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    case seoAction.getSeoExportStatus.REQUEST:
      return {
        ...state,
        getSeoExportStatus: {
          loading: true,
          ...state.exportStatus,
          message: { ...DEFAULT_MSG }
        }
      };

    case seoAction.getSeoExportStatus.SUCCESS:
      return {
        ...state,
        getSeoExportStatus: {
          ...state.exportStatus,
          loading: false,
          exportStatus: response
        }
      };

    case seoAction.getSeoExportStatus.FAILURE:
      return {
        ...state,
        getSeoExportStatus: {
          ...state.exportStatus,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    case seoAction.exportSeoData.REQUEST:
      return {
        ...state,
        exportSeoData: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };

    case seoAction.exportSeoData.SUCCESS:
      return {
        ...state,
        exportSeoData: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };

    case seoAction.exportSeoData.FAILURE:
      return {
        ...state,
        exportSeoData: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    default:
      return state;
  }
}

export default seoReducer;
