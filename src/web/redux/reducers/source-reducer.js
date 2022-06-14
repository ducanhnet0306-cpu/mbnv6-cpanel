import { sourceAction } from '../actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

export const initialState = {
  getAllSources: {
    ...apiState,
    results: []
  }
};

function sourceReducer(state = initialState, action) {
  const { type, response, error } = action;

  switch (type) {
    // GET (all sources).
    case sourceAction.getAllSources.REQUEST: {
      return {
        ...state,
        getAllSources: {
          ...state.getAllSources,
          ...apiState,
          loading: true
        }
      };
    }

    case sourceAction.getAllSources.SUCCESS: {
      return {
        ...state,
        getAllSources: {
          loading: false,
          results: response
        }
      };
    }

    case sourceAction.getAllSources.FAILURE: {
      return {
        ...state,
        getAllSources: {
          ...state.getAllSources,
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error?.message },
          results: []
        }
      };
    }

    // Default.
    default:
      return state;
  }
}

export default sourceReducer;
