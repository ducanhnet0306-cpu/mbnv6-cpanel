import { addIndex } from 'utils';
import { wardAction } from '../actions/ward-action';

export const initialState = {
  result: {
    id: 0,
    code: '',
    code_url: '',
    name: ''
  },
  results: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false,
  ward: { value: {}, _id: 0 }
};

function wardReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  console.log('act', action);

  switch (type) {
    // GET (ward).
    case wardAction.getWard.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.getWard.SUCCESS: {
      return {
        ...state,
        result: { ...response },
        loading: false
      };
    }

    case wardAction.getWard.FAILURE: {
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
      addIndex(response, 0);

      return {
        ...state,
        results: response,
        loading: false,
        onDelete: false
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
      console.log('p', p);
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
      return {
        ...state,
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

    //get ward by id
    case wardAction.getWardById.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.getWardById.SUCCESS: {
      return { ...state, ward: { value: response, _id: p.id }, loading: false };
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
