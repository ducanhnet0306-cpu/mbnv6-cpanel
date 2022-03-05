import { addIndex } from 'utils';
import { categoryAction } from '../actions/category-action';

export const initialState = {
  categories: [],

  message: {
    type: null,
    content: null
  },
  loading: false
};

function categoryReducer(state = initialState, action) {
  const { type, error, response } = action;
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
    // CLEAN.
    case categoryAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        message: null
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
