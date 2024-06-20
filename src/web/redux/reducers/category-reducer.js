import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';
import { categoryAction } from '../actions/category-action';
import { resources } from 'resources';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

export const initialState = {
  addCategory: {
    ...apiState,
    id: undefined
  },

  editCategory: {
    ...apiState
  },

  getCategory: {
    ...apiState,
    result: null
  },

  getCategories: {
    ...apiState,
    results: [],
    onDelete: false
  },

  getCategoriesByParentId: {
    ...apiState,
    parent_id: 0,
    site_id: 1,
    status: 1,
    results: {},
    onDelete: false
  },

  categories: [],

  getCategoryConfig: {
    loading: false,
    getCategoryConfig: undefined,
    message: { type: null, content: null }
  },

  modifyCategoryCms: {
    ...apiState,
    id: undefined
  },

  getCategoryCms: {
    ...apiState,
    result: null
  },

  getCategoriesCmsByParentId: {
    ...apiState,
    parent_id: 0,
    site_id: 1,
    status: 1,
    offset: 0,
    results: {},
    onDelete: false
  },

  getCategoryCmsConfig: {
    loading: false,
    getCategoryCmsConfig: undefined,
    message: { type: null, content: null }
  },

  setDisplayCategoryCms: {},

  getCategoryBrands: {
    loading: false,
    message: { ...DEFAULT_MSG },
    getCategoryBrands: []
  },

  loadCategoryBrands: { ...DEFAULT_MSG },

  deleteCategoryBrand: { ...DEFAULT_MSG },

  modifyCategoryBrand: {
    id: undefined,
    loading: false,
    message: { ...DEFAULT_MSG }
  },

  message: {
    type: null,
    content: null
  },
  loading: false,
  onToggle: false
};

function categoryReducer(state = initialState, action) {
  const { type, error, response, p } = action;

  switch (type) {
    case categoryAction.getCategoriesByFlowId.REQUEST: {
      return {
        ...state,
        categories: [],
        loading: true,
        message: null
      };
    }

    case categoryAction.getCategoriesByFlowId.SUCCESS: {
      addIndex(response, 0);
      return {
        ...state,
        categories: response,
        loading: false,
        message: null
      };
    }

    case categoryAction.getCategoriesByFlowId.FAILURE: {
      return {
        ...state,
        categories: [],
        loading: false,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    case categoryAction.updateCategoryFlowById.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case categoryAction.updateCategoryFlowById.SUCCESS: {
      return {
        ...state,
        loading: false,
        message: {
          type: 'success',
          content: response.message
        }
      };
    }

    case categoryAction.updateCategoryFlowById.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // GET (category).
    case categoryAction.getCategory.REQUEST: {
      return {
        ...state,
        getCategory: {
          ...state.getCategory,
          loading: true
        }
      };
    }

    case categoryAction.getCategory.SUCCESS: {
      return {
        ...state,
        getCategory: {
          ...apiState,
          result: response
        }
      };
    }

    case categoryAction.getCategory.FAILURE: {
      return {
        ...state,
        getCategory: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          result: null
        }
      };
    }

    // GET (categories).
    case categoryAction.getCategories.REQUEST: {
      return {
        ...state,
        addCategory: {
          ...apiState,
          id: undefined
        },
        editCategory: {
          ...apiState
        },
        getCategories: {
          ...state.getCategories,
          ...apiState,
          loading: true
        }
      };
    }

    case categoryAction.getCategories.SUCCESS: {
      addIndex(response, 0);

      return {
        ...state,
        getCategories: {
          ...state.getCategories,
          loading: false,
          results: response,
          onDelete: false
        }
      };
    }

    case categoryAction.getCategories.FAILURE: {
      return {
        ...state,
        getCategories: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };
    }

    // GET (categories).
    case categoryAction.getCategoriesByParentId.REQUEST: {
      return {
        ...state,
        addCategory: {
          ...apiState,
          id: undefined
        },
        editCategory: {
          ...apiState
        },
        getCategoriesByParentId: {
          ...state.getCategoriesByParentId,
          ...apiState,
          loading: true,
          parent_id: action.id,
          site_id: action.site_id,
          status: action.status
        }
      };
    }

    case categoryAction.getCategoriesByParentId.SUCCESS: {
      let { total, items } = response;
      let pageInfo = getPageInfo(p.offset, p.limit, total);

      addIndex(items, p.offset);

      return {
        ...state,
        getCategoriesByParentId: {
          ...state.getCategoriesByParentId,
          loading: false,
          results: {
            items: items,
            total: total,
            ...pageInfo
          },
          onDelete: false
        }
      };
    }

    case categoryAction.getCategoriesByParentId.FAILURE: {
      return {
        ...state,
        getCategoriesByParentId: {
          ...state.getCategoriesByParentId,
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          results: {}
        }
      };
    }

    // POST.
    case categoryAction.addCategory.REQUEST: {
      return {
        ...state,
        addCategory: {
          ...apiState,
          loading: true
        }
      };
    }

    case categoryAction.addCategory.SUCCESS: {
      return {
        ...state,
        addCategory: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          id: response.id
        }
      };
    }

    case categoryAction.addCategory.FAILURE: {
      return {
        ...state,
        addCategory: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // PUT.
    case categoryAction.editCategory.REQUEST: {
      return {
        ...state,
        editCategory: {
          ...apiState,
          loading: true
        }
      };
    }

    case categoryAction.editCategory.SUCCESS: {
      delete p.type;

      return {
        ...state,
        editCategory: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        getCategory: {
          ...apiState,
          result: { ...p }
        },
        onToggle: p.enabled !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case categoryAction.editCategory.FAILURE: {
      return {
        ...state,
        editCategory: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // DELETE.
    case categoryAction.deleteCategory.REQUEST: {
      return {
        ...state,
        getCategoriesByParentId: {
          ...state.getCategoriesByParentId,
          loading: true
        }
      };
    }

    case categoryAction.deleteCategory.SUCCESS: {
      return {
        ...state,
        getCategoriesByParentId: {
          ...state.getCategoriesByParentId,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          onDelete: true
        }
      };
    }

    case categoryAction.deleteCategory.FAILURE: {
      return {
        ...state,
        getCategoriesByParentId: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // GET (category cms).
    case categoryAction.getCategoryCms.REQUEST: {
      return {
        ...state,
        getCategoryCms: {
          ...state.getCategoryCms,
          loading: true
        }
      };
    }

    case categoryAction.getCategoryCms.SUCCESS: {
      return {
        ...state,
        getCategoryCms: {
          ...apiState,
          result: response
        }
      };
    }

    case categoryAction.getCategoryCms.FAILURE: {
      return {
        ...state,
        getCategoryCms: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          result: null
        }
      };
    }

    // GET (categories cms).
    case categoryAction.getCategoriesCmsByParentId.REQUEST: {
      return {
        ...state,
        modifyCategoryCms: {
          ...apiState,
          id: undefined
        },
        getCategoriesCmsByParentId: {
          ...state.getCategoriesByParentId,
          ...apiState,
          loading: true,
          parent_id: action.id,
          site_id: action.site_id,
          status: action.status,
          offset: action.offset
        }
      };
    }

    case categoryAction.getCategoriesCmsByParentId.SUCCESS: {
      let { total, items } = response;
      let pageInfo = getPageInfo(p.offset, 20, total);

      addIndex(items, p.offset);

      return {
        ...state,
        getCategoriesCmsByParentId: {
          ...state.getCategoriesCmsByParentId,
          loading: false,
          results: {
            items: items,
            total: total,
            ...pageInfo
          },
          onDelete: false
        }
      };
    }

    case categoryAction.getCategoriesCmsByParentId.FAILURE: {
      return {
        ...state,
        getCategoriesCmsByParentId: {
          ...state.getCategoriesByParentId,
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          results: {}
        }
      };
    }

    // GET (category cms config).
    case categoryAction.getCategoryCmsConfig.REQUEST: {
      return {
        ...state,
        getCategoryCmsConfig: {
          ...state.getCategoryCmsConfig,
          loading: true,
          getCategoryCmsConfig: undefined
        }
      };
    }

    case categoryAction.getCategoryCmsConfig.SUCCESS: {
      return {
        ...state,
        getCategoryCmsConfig: {
          ...state.getCategoryCmsConfig,
          loading: false,
          getCategoryCmsConfig: response
        }
      };
    }

    case categoryAction.getCategoryCmsConfig.FAILURE: {
      return {
        ...state,
        getCategoryCmsConfig: {
          ...state.getCategoryCmsConfig,
          loading: false,
          message: { type: 'error', content: error.message }
        }
      };
    }

    // POST (category cms).
    case categoryAction.addCategoryCms.REQUEST: {
      return {
        ...state,
        modifyCategoryCms: {
          ...apiState,
          loading: true
        }
      };
    }

    case categoryAction.addCategoryCms.SUCCESS: {
      return {
        ...state,
        modifyCategoryCms: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          id: response.id
        }
      };
    }

    case categoryAction.addCategoryCms.FAILURE: {
      return {
        ...state,
        modifyCategoryCms: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // PUT (category cms).
    case categoryAction.editCategoryCms.REQUEST: {
      return {
        ...state,
        modifyCategoryCms: {
          ...apiState,
          loading: true
        }
      };
    }

    case categoryAction.editCategoryCms.SUCCESS: {
      delete p.type;

      return {
        ...state,
        modifyCategoryCms: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        getCategoryCms: {
          ...apiState,
          result: { ...p }
        },
        onToggle: p.enabled !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case categoryAction.editCategoryCms.FAILURE: {
      return {
        ...state,
        modifyCategoryCms: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // PUT (category cms).
    case categoryAction.setDisplayCategoryCms.REQUEST: {
      return {
        ...state,
        setDisplayCategoryCms: {
          ...apiState,
          loading: true
        }
      };
    }

    case categoryAction.setDisplayCategoryCms.SUCCESS: {
      return {
        ...state,
        onToggle: p.publish !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case categoryAction.setDisplayCategoryCms.FAILURE: {
      return {
        ...state,
        setDisplayCategoryCms: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // DELETE (category cms).
    case categoryAction.deleteCategoryCms.REQUEST: {
      return {
        ...state,
        getCategoriesCmsByParentId: {
          ...state.getCategoriesCmsByParentId,
          loading: true
        }
      };
    }

    case categoryAction.deleteCategoryCms.SUCCESS: {
      return {
        ...state,
        getCategoriesCmsByParentId: {
          ...state.getCategoriesCmsByParentId,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          onDelete: true
        }
      };
    }

    case categoryAction.deleteCategoryCms.FAILURE: {
      return {
        ...state,
        getCategoriesCmsByParentId: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // Get All Config.
    case categoryAction.getCategoryConfig.REQUEST:
      return {
        ...state,
        getCategoryConfig: {
          ...state.getCategoryConfig,
          loading: true,
          getCategoryConfig: undefined
        }
      };

    case categoryAction.getCategoryConfig.SUCCESS:
      return {
        ...state,
        getCategoryConfig: {
          ...state.getCategoryConfig,
          loading: false,
          getCategoryConfig: response
        }
      };

    case categoryAction.getCategoryConfig.FAILURE:
      return {
        ...state,
        getCategoryConfig: {
          ...state.getCategoryConfig,
          loading: false,
          message: { type: 'error', content: error.message }
        }
      };

    // Get Category_Brands
    case categoryAction.getCategoryBrands.REQUEST: {
      return {
        ...state,
        getCategoryBrands: {
          loading: true,
          getCategoryBrands: [],
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case categoryAction.getCategoryBrands.SUCCESS: {
      addIndex(response, 0);

      return {
        ...state,
        getCategoryBrands: {
          ...state.getCategoryBrands,
          loading: false,
          getCategoryBrands: response
        }
      };
    }

    case categoryAction.getCategoryBrands.FAILURE: {
      return {
        ...initialState,
        getCategoryBrands: {
          ...state.getCategoryBrands,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };
    }
    // Delete Category Brand
    case categoryAction.deleteCategoryBrand.REQUEST:
      return { ...state, deleteCategoryBrand: { ...DEFAULT_MSG } };

    case categoryAction.deleteCategoryBrand.SUCCESS:
      return {
        ...state,
        deleteCategoryBrand: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    case categoryAction.deleteCategoryBrand.FAILURE:
      return {
        ...state,
        deleteCategoryBrand: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case categoryAction.addCategoryBrand.REQUEST:
      return {
        ...state,
        modifyCategoryBrand: {
          ...state.modifyCategoryBrand,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };

    case categoryAction.addCategoryBrand.SUCCESS:
      return {
        ...state,
        modifyCategoryBrand: {
          id: response.id,
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: resources.common.addSuccess
          }
        }
      };
    case categoryAction.addCategoryBrand.FAILURE:
      return {
        ...state,
        modifyCategoryBrand: {
          ...state.modifyCategoryBrand,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    case categoryAction.loadCategoryBrands.REQUEST:
      return { ...state, loadCategoryBrands: { ...DEFAULT_MSG } };

    case categoryAction.loadCategoryBrands.SUCCESS:
      return {
        ...state,
        loadCategoryBrands: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    case categoryAction.loadCategoryBrands.FAILURE:
      return {
        ...state,
        loadCategoryBrands: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case categoryAction.CLEAR_ALL_MODIFY_CATEGORY_BRAND:
      return {
        ...state,
        modifyCategoryBrand: {
          id: undefined,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };

    case categoryAction.CLEAR_ALL_GET_CATEGORY_BRANDS:
      return {
        ...state,
        getCategoryBrands: {
          loading: false,
          getCategoryBrands: [],
          message: { ...DEFAULT_MSG }
        },
        deleteCategoryBrand: { ...DEFAULT_MSG },
        loadCategoryBrands: { ...DEFAULT_MSG }
      };

    // CLEAN.
    case categoryAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        message: null,
        getCategoriesByParentId: {
          ...state.getCategoriesByParentId,
          message: { ...DEFAULT_MSG }
        },
        addCategory: {
          ...apiState,
          message: { ...DEFAULT_MSG }
        },
        editCategory: {
          ...apiState,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case categoryAction.CLEAN_DATA: {
      return {
        ...state,
        loading: false,
        categories: []
      };
    }

    default:
      return state;
  }
}

export default categoryReducer;
