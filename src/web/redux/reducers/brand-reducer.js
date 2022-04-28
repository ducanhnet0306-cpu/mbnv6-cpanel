import { brandAction } from 'redux/actions';
import { resources } from 'resources';
import { addIndex, getPageInfo, MSG_TYPES, DEFAULT_MSG } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

const initialState = {
  brands: [],
  models: [],
  brandCategoriesParent: [],

  cpanelBrandsByParentId: {
    items: [],
    total: 0,

    page: 0,
    pageCount: 0
  },

  loading: false,
  refesh: false,
  message: {
    type: null,
    content: null
  },

  brand: null,
  model: null,
  modifyBrand: { id: undefined, loading: false, message: { ...DEFAULT_MSG } },
  getBrandById: { brand: undefined, message: { ...DEFAULT_MSG } },
  addBulkModel: { ...apiState }
};

function brandReducer(state = initialState, action) {
  const { type, error, p, response } = action;

  switch (type) {
    // Clear brand (1 item/list).
    case brandAction.CLEAR_ALL_MODIFY_BRAND:
      return {
        ...state,
        getBrandById: { brand: undefined, message: { ...DEFAULT_MSG } },
        modifyBrand: {
          id: undefined,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    case brandAction.getBrandsByParentId.REQUEST: {
      return {
        ...state,
        brands: [...initialState.brands],
        loading: true,
        message: null
      };
    }
    case brandAction.getBrandsByParentId.SUCCESS: {
      addIndex(response, 0);
      return {
        ...state,
        brands: [...response],
        loading: false,
        message: null
      };
    }
    case brandAction.getBrandsByParentId.FAILURE: {
      return {
        ...state,
        brands: [...initialState.brands],
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case brandAction.getModelsByParentId.REQUEST: {
      return {
        ...state,
        models: [...initialState.models],
        loading: true,
        message: null
      };
    }
    case brandAction.getModelsByParentId.SUCCESS: {
      return {
        ...state,
        models: [...response],
        loading: false,
        message: null
      };
    }
    case brandAction.getModelsByParentId.FAILURE: {
      return {
        ...state,
        models: [...initialState.models],
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case brandAction.getBrandCategoriesParent.REQUEST: {
      return {
        ...state,
        brandCategoriesParent: [...initialState.brandCategoriesParent],
        loading: true,
        message: null
      };
    }
    case brandAction.getBrandCategoriesParent.SUCCESS: {
      return {
        ...state,
        brandCategoriesParent: [...response],
        loading: false,
        message: null
      };
    }
    case brandAction.getBrandCategoriesParent.FAILURE: {
      return {
        ...state,
        brandCategoriesParent: [...initialState.brandCategoriesParent],
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case brandAction.cpanelGetBrandsByParentId.REQUEST: {
      return {
        ...state,
        cpanelBrandsByParentId: { ...initialState.cpanelBrandsByParentId },
        loading: true,
        message: null,
        refesh: false
      };
    }
    case brandAction.cpanelGetBrandsByParentId.SUCCESS: {
      let { items, total } = response;

      let pageInfo = getPageInfo(p.offset, p.limit, total);
      addIndex(items, parseInt(p.offset));

      return {
        ...state,
        cpanelBrandsByParentId: {
          ...initialState.cpanelBrandsByParentId,
          items: items,
          total: total,

          ...pageInfo
        },
        loading: false,
        message: null
      };
    }
    case brandAction.cpanelGetBrandsByParentId.FAILURE: {
      return {
        ...state,
        cpanelBrandsByParentId: {
          ...initialState.cpanelBrandsByParentId
        },
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case brandAction.CLEAR_DATA_CPANEL_GET_BRANDS_BY_PARENT_ID: {
      return {
        ...state,
        cpanelBrandsByParentId: { ...initialState.cpanelBrandsByParentId }
      };
    }
    case brandAction.getBrand.REQUEST:
    case brandAction.getBrand.FAILURE: {
      return {
        ...state,
        brand: null
      };
    }
    case brandAction.getBrand.SUCCESS: {
      return {
        ...state,
        brand: response
      };
    }

    case brandAction.getModel.REQUEST:
    case brandAction.getModel.FAILURE: {
      return {
        ...state,
        model: null
      };
    }
    case brandAction.getModel.SUCCESS: {
      return {
        ...state,
        model: response
      };
    }

    case brandAction.getBrandById.REQUEST:
      return {
        ...state,
        getBrandById: { brand: undefined, message: { ...DEFAULT_MSG } }
      };
    case brandAction.getBrandById.SUCCESS:
      return {
        ...state,
        getBrandById: {
          ...state.getBrandById,
          brand: response
        }
      };
    case brandAction.getBrandById.FAILURE:
      return {
        ...state,
        getBrandById: {
          ...state.getBrandById,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case brandAction.updateBrand.REQUEST: {
      return {
        ...state,
        modifyBrand: {
          ...state.modifyBrand,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case brandAction.updateBrand.SUCCESS: {
      return {
        ...state,
        modifyBrand: {
          ...state.modifyBrand,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    }

    case brandAction.updateBrand.FAILURE: {
      return {
        ...state,
        modifyBrand: {
          ...state.modifyBrand,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };
    }

    case brandAction.getBrandById.REQUEST:
      return {
        ...state,
        getBrandById: { brand: undefined, message: { ...DEFAULT_MSG } }
      };
    case brandAction.getBrandById.SUCCESS:
      return {
        ...state,
        getBrandById: {
          ...initialState.getBrandById,
          brand: response
        }
      };
    case brandAction.getBrandById.FAILURE:
      return {
        ...state,
        getBrandById: {
          ...state.getBrandById,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case brandAction.addBrand.REQUEST: {
      return {
        ...state,
        modifyBrand: {
          ...state.modifyBrand,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case brandAction.addBrand.SUCCESS: {
      return {
        ...state,
        modifyBrand: {
          id: response.id,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    }

    case brandAction.addBrand.FAILURE: {
      return {
        ...state,
        modifyBrand: {
          ...state.modifyBrand,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };
    }

    case brandAction.updateBrand.REQUEST: {
      return {
        ...state,
        modifyBrand: {
          ...state.modifyBrand,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case brandAction.updateBrand.SUCCESS: {
      return {
        ...state,
        modifyBrand: {
          ...state.modifyBrand,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    }

    case brandAction.updateBrand.FAILURE: {
      return {
        ...state,
        modifyBrand: {
          ...state.modifyBrand,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };
    }

    case brandAction.enableBrand.REQUEST: {
      return {
        ...state,
        message: null
      };
    }

    case brandAction.enableBrand.SUCCESS: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: resources.common.updateSuccess
        },
        refesh: true
      };
    }

    case brandAction.enableBrand.FAILURE: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case brandAction.deleteBrand.REQUEST: {
      return {
        ...state,
        message: null
      };
    }

    case brandAction.deleteBrand.SUCCESS: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: resources.common.updateSuccess
        },
        refesh: true
      };
    }

    case brandAction.deleteBrand.FAILURE: {
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    case brandAction.CLEAR_MESSAGE: {
      return {
        ...state,
        message: null
      };
    }

    // addBulkModel
    case brandAction.addBulkModel.REQUEST: {
      return {
        ...state,
        addBulkModel: { ...apiState, loading: true }
      };
    }

    case brandAction.addBulkModel.SUCCESS: {
      return {
        ...state,
        addBulkModel: { ...apiState, result: response }
      };
    }

    case brandAction.addBulkModel.FAILURE: {
      return {
        ...state,
        addBulkModel: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // clearMsg
    case brandAction.clearMsg.type: {
      const { attr } = action;
      return {
        ...state,
        [attr]: { ...apiState }
      };
    }

    default:
      return state;
  }
}
export default brandReducer;
