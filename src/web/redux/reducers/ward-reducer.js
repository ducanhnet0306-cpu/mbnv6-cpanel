import { addIndex, getPageInfo } from 'utils';
import { wardAction } from '../actions/ward-action';

export const initialState = {
  offset: 0,
  limit: 5,
  result: {
    id: 0,
    code: '',
    code_url: '',
    name: ''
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

function wardReducer(state = initialState, action) {
  let { type, response, error, p } = action;
  console.log('action', action);
  switch (type) {
    // GET (ward).
    case wardAction.getWardById.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.getWardById.SUCCESS: {
      return {
        ...state,
        result: { ...response },
        loading: false
      };
    }

    case wardAction.getWardById.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // GET (wards).
    case wardAction.getWardsByDistrictId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.getWardsByDistrictId.SUCCESS: {
      delete p.type;

      let { offset, limit } = p;
      let total = response.length;
      let pageInfo = getPageInfo(offset, limit, total);
      let temp = response.slice(offset, offset + limit);

      addIndex(temp, offset);
      console.log('res', response);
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

    case wardAction.getWardsByDistrictId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // POST.
    case wardAction.addWard.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.addWard.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        }
      };
    }

    case wardAction.addWard.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // PUT.
    case wardAction.editWard.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.editWard.SUCCESS: {
      delete p.type;

      return {
        ...state,
        result: { ...p },
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        }
      };
    }

    case wardAction.editWard.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // DELETE.
    case wardAction.deleteWard.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.deleteWard.SUCCESS: {
      let {
        offset,
        limit,
        results: { total, page, pageCount }
      } = state;
      let _offset =
        total % limit === 1 && page === pageCount ? offset - limit : offset;

      return {
        ...state,
        offset: _offset,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        },
        onDelete: true
      };
    }

    case wardAction.deleteWard.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // CLEAN.
    case wardAction.CLEAN_MESSAGE: {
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

export default wardReducer;
