import { brandAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';

const initialState = {
  brands: [],
  models: [],

  loading: false,
  message: {
    type: null,
    content: null
  },

  brand: null,
  model: null
};

function brandReducer(state = initialState, action) {
  const { type, error, p, response } = action;
  switch (type) {
    case brandAction.getBrandsByParentId.REQUEST: {
      return {
        ...state,
        brands: [...initialState.brands],
        loading: true,
        message: null
      };
    }
    case brandAction.getBrandsByParentId.SUCCESS: {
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

    default:
      return state;
  }
}
export default brandReducer;
