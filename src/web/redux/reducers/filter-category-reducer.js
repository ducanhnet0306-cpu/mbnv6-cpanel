import { filterCategoryAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES, addIndex } from 'utils';

const initialState = {
  loading: false,
  message: DEFAULT_MSG,
  getFilterCategories: {
    filterCategories: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  deleteFilterCategory: {
    message: { ...DEFAULT_MSG }
  },
  updateFilterCategory: {
    message: { ...DEFAULT_MSG }
  },
  createFilterCategory: {
    message: { ...DEFAULT_MSG }
  }
};

export default function filterCategoryReducer(state = initialState, action) {
  const resp = action.response || {};
  const p = action.p;

  switch (action.type) {
    // Get All.
    case filterCategoryAction.getFilterCategories.REQUEST:
      return {
        ...state,
        getFilterCategories: {
          loading: true,
          message: { ...DEFAULT_MSG },
          filterCategories: []
        }
      };
    case filterCategoryAction.getFilterCategories.SUCCESS:
      // Add 'index' property.
      const filterCategories = resp;
      addIndex(filterCategories, 0);
      return {
        ...state,
        getFilterCategories: {
          ...state.getFilterCategories,
          loading: false,
          // pageCount: pageInfo.pageCount,
          filterCategories: filterCategories
        }
      };
    case filterCategoryAction.getFilterCategories.FAILURE:
      return {
        ...state,
        getFilterCategories: {
          ...state.getFilterCategories,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };

    // Delete Filter Config.
    case filterCategoryAction.deleteFilterCategory.REQUEST:
      return {
        ...state,
        deleteFilterCategory: {
          message: { ...DEFAULT_MSG }
        }
      };

    case filterCategoryAction.deleteFilterCategory.SUCCESS:
      return {
        ...state,
        deleteFilterCategory: {
          ...state.deleteFilterCategory,
          message: { type: 'success', content: resp.message }
        }
      };

    case filterCategoryAction.deleteFilterCategory.FAILURE:
      return {
        ...state,
        deleteFilterCategory: {
          ...state.deleteFilterCategory,
          message: {
            type: 'error',
            content: action.error.message
          }
        }
      };

    // Delete Filter Config.
    case filterCategoryAction.updateFilterCategory.REQUEST:
      return {
        ...state,
        updateFilterCategory: {
          message: { ...DEFAULT_MSG }
        }
      };
    case filterCategoryAction.updateFilterCategory.SUCCESS:
      return {
        ...state,
        updateFilterCategory: {
          ...state.updateFilterCategory,
          message: { type: 'success', content: resp.message }
        }
      };
    case filterCategoryAction.updateFilterCategory.FAILURE:
      return {
        ...state,
        updateFilterCategory: {
          ...state.updateFilterCategory,
          message: { type: 'error', content: action.error.message }
        }
      };
    // Create Filter Category.
    case filterCategoryAction.createFilterCategory.REQUEST:
      return {
        ...state,
        createFilterCategory: {
          message: { ...DEFAULT_MSG }
        }
      };

    case filterCategoryAction.createFilterCategory.SUCCESS:
      return {
        ...state,
        createFilterCategory: {
          ...state.createFilterCategory,
          message: { type: 'success', content: resp.message }
        }
      };

    case filterCategoryAction.createFilterCategory.FAILURE:
      return {
        ...state,
        createFilterCategory: {
          ...state.createFilterCategory,
          message: { type: 'error', content: action.error.message }
        }
      };

    // CLEAR MESSAGE.
    case filterCategoryAction.CLEAR_GET_FILTER_CATEGORIES_MESSAGE:
      return {
        ...state,
        getFilterCategories: {
          ...state.getFilterCategories,
          message: { type: null, content: null }
        }
      };

    case filterCategoryAction.CLEAR_DELETE_FILTER_CATEGORY_MESSAGE:
      return {
        ...state,
        deleteFilterCategory: {
          ...state.deleteFilterCategory,
          message: { type: null, content: null }
        }
      };

    case filterCategoryAction.CLEAR_UPDATE_FILTER_CATEGORY_MESSAGE:
      return {
        ...state,
        updateFilterCategory: {
          ...state.updateFilterCategory,
          message: { type: null, content: null }
        }
      };

    case filterCategoryAction.CLEAR_CREATE_FILTER_CATEGORY_MESSAGE:
      return {
        ...state,
        createFilterCategory: {
          ...state.createFilterCategory,
          message: { type: null, content: null }
        }
      };

    default:
      return state;
  }
}
