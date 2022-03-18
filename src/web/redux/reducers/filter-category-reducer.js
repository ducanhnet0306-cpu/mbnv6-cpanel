import { filterCategoryAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES, addIndex } from 'utils';

const initialState = {
  loading: false,
  message: DEFAULT_MSG,
  getFilterCategories: {
    filterCategories: [],
    pageCount: 0,
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  deleteFilterCategory: {
    message: { ...DEFAULT_MSG }
  },
  updateFilterCategory: {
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
          message: { type: 'success', content: 'Xóa thành công!' }
        }
      };
    case filterCategoryAction.deleteFilterCategory.FAILURE:
      return {
        ...state,
        deleteFilterCategory: {
          ...state.deleteFilterCategory,
          message: {
            type: 'error',
            content: 'Không tìm thấy, Xóa không thành công!'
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
          message: { type: 'success', content: 'Cập nhật thành công!' }
        }
      };
    case filterCategoryAction.updateFilterCategory.FAILURE:
      return {
        ...state,
        updateFilterCategory: {
          ...state.updateFilterCategory,
          message: { type: 'error', content: 'Cập nhật không thành công!' }
        }
      };

    // CLEAR MESSAGE.
    case filterCategoryAction.CLEAR_GET_FILTER_CATEGORIES_MESSAGE:
      return {
        ...state,
        getFilterConfigs: {
          ...state.getFilterConfigs,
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

    default:
      return state;
  }
}
