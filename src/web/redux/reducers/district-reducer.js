import { addIndex, getPageInfo } from 'utils';
import { districtAction } from '../actions/district-action';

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

function districtReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // GET (districts).
    case districtAction.getDistricts.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case districtAction.getDistricts.SUCCESS: {
      delete p.type;

      let temp = response.filter(x => x.parent_id != 0);

      return {
        ...state,
        ...p,
        results: {
          ...state.results,
          items: [...temp]
        },
        loading: false
      };
    }

    case districtAction.getDistricts.FAILURE: {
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
    case districtAction.CLEAN_MESSAGE: {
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

export default districtReducer;
