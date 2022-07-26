import { filterRangeAction } from 'redux/actions';
import { resources } from 'resources';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, result: undefined };
const defaultMessage = { type: undefined, content: '' };
const initialState = {
  //state of get data
  filterRangesByFilterId: apiState,
  filterRange: apiState,
  message: defaultMessage,

  // state of update
  updateState: {
    message: defaultMessage,
    loading: false
  },
  refesh: false
};
export default function filterRangeReducer(state = initialState, action) {
  const { type, response, error } = action;
  switch (type) {
    // Get filter ranges by filter_id.
    case filterRangeAction.getFilterRangesByFilterId.REQUEST: {
      return {
        ...state,
        filterRangesByFilterId: {
          ...initialState.filterRangesByFilterId,
          loading: true
        },
        refesh: false
      };
    }
    case filterRangeAction.getFilterRangesByFilterId.SUCCESS: {
      return {
        ...state,
        filterRangesByFilterId: {
          ...initialState.filterRangesByFilterId,
          loading: false,
          result: response
        }
      };
    }
    case filterRangeAction.getFilterRangesByFilterId.FAILURE: {
      return {
        ...state,
        filterRangesByFilterId: {
          ...initialState.filterRangesByFilterId,
          loading: false
        },
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message || resources.generalError
        }
      };
    }
    // Get filter range by id.
    case filterRangeAction.getFilterRangeById.REQUEST: {
      return {
        ...state,
        filterRange: {
          ...initialState.filterRange,
          loading: true
        }
      };
    }
    case filterRangeAction.getFilterRangeById.SUCCESS: {
      return {
        ...state,
        filterRange: {
          ...initialState.filterRange,
          result: response
        }
      };
    }
    case filterRangeAction.getFilterRangeById.FAILURE: {
      return {
        ...state,
        filterRange: {
          ...initialState.filterRange
        },
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message || resources.generalError
        }
      };
    }
    //Create filter range.
    case filterRangeAction.createFilterRange.REQUEST: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          loading: true
        }
      };
    }
    case filterRangeAction.createFilterRange.SUCCESS: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        }
      };
    }
    case filterRangeAction.createFilterRange.FAILURE: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message || resources.generalError
          }
        }
      };
    }
    //Update filter range.
    case filterRangeAction.updateFilterRange.REQUEST: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          loading: true
        }
      };
    }
    case filterRangeAction.updateFilterRange.SUCCESS: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        }
      };
    }
    case filterRangeAction.updateFilterRange.FAILURE: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message || resources.generalError
          }
        }
      };
    }
    //Delete filter range.
    case filterRangeAction.deleteFilterRange.REQUEST: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          loading: true
        }
      };
    }
    case filterRangeAction.deleteFilterRange.SUCCESS: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        refesh: true
      };
    }
    case filterRangeAction.deleteFilterRange.FAILURE: {
      return {
        ...state,
        updateState: {
          ...initialState.updateState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }
    // Clear message.
    case filterRangeAction.CLEAR_ALL_MESSAGE: {
      return {
        ...state,
        message: defaultMessage,
        updateState: initialState.updateState
      };
    }
    default:
      return state;
  }
}
