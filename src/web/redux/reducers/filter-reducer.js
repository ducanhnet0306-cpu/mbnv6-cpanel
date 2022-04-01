import { filterAction } from 'redux/actions';
import { addIndex, MSG_TYPES } from 'utils';
const initialState = {
  filters: [],
  filter: {
    id: 0,
    name: '',
    parent_id: 0,
    code: '',
    name: '',
    label: '',
    suffix: '',
    field_name: '',
    data_source: '',
    input_type: 'tree',
    publish: false,
    inline: false,
    hidden: false,
    text_filter: false
  },
  loading: false,
  message: {
    type: null,
    content: null
  },
  refesh: false
};

function filterReducer(state = initialState, action) {
  let { type, error, response, p } = action;

  switch (type) {
    case filterAction.getFilters.REQUEST: {
      return {
        ...state,
        filters: [],
        loading: true,
        refesh: false,
        message: null
      };
    }
    case filterAction.getFilters.SUCCESS: {
      addIndex(response, 0);
      return {
        ...state,
        filters: [...response],
        loading: false,
        message: null
      };
    }
    case filterAction.getFilters.FAILURE: {
      return {
        ...initialState,
        filters: [],
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case filterAction.getFilter.REQUEST: {
      return {
        ...state,
        filter: {
          ...initialState.filter
        },
        loading: true,
        message: null
      };
    }
    case filterAction.getFilter.SUCCESS: {
      return {
        ...state,
        filter: response,
        loading: false,
        message: null
      };
    }
    case filterAction.getFilter.FAILURE: {
      return {
        ...state,
        filter: {
          ...initialState.filter
        },
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case filterAction.addFilter.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }
    case filterAction.addFilter.SUCCESS: {
      return {
        ...state,
        loading: false,
        refesh: true,
        filter: {
          ...initialState.filter
        },
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    }
    case filterAction.addFilter.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case filterAction.updateFilter.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }
    case filterAction.updateFilter.SUCCESS: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    }
    case filterAction.updateFilter.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case filterAction.deleteFilter.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null,
        refesh: false
      };
    }
    case filterAction.deleteFilter.SUCCESS: {
      return {
        ...state,
        loading: false,
        refesh: true,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: response.message
        }
      };
    }
    case filterAction.deleteFilter.FAILURE: {
      return {
        ...state,
        loading: false,
        refesh: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    case filterAction.FILTERS_CLEAN_MESSAGE: {
      return {
        ...state,
        message: null
      };
    }
    case filterAction.FILTERS_CLEAN_DATA: {
      return {
        ...state,
        filter: {
          ...initialState.filter
        }
      };
    }
    default:
      return state;
  }
}

export default filterReducer;
