import { addIndex, getPageInfo } from 'utils';
import { cityAction } from '../actions/city-action';

export const initialState = {
  offset: 0,
  limit: 20,
  result: {
    id: 0,
    parent_id: 0,
    code: '',
    code_url: '',
    name: '',
    sort: 0
  },
  results: {
    items: [],
    total: 0,
    page: 0,
    pageCount: 0
  },
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false
};

function cityReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // GET (cities).
    case cityAction.getCities.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.getCities.SUCCESS: {
      delete p.type;

      let { offset, limit } = p;
      let total = response.length;
      let pageInfo = getPageInfo(offset, limit, total);
      let temp = response.slice(offset, offset + limit);

      addIndex(temp, offset);

      return {
        ...state,
        ...p,
        results: {
          items: temp,
          total: total,
          ...pageInfo
        },
        loading: false
      };
    }

    case cityAction.getCities.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // CLEAN.
    case cityAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        open: false
      };
    }

    default:
      return state;
  }
}

export default cityReducer;
