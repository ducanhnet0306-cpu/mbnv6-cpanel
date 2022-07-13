import { addIndex, DEFAULT_MSG, MSG_TYPES } from 'utils';
import { wardAction } from '../actions/ward-action';

export const initialState = {
  wardById: {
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
  ward: { value: {}, _id: 0 },
  /** Item chung cho Add/Modify. */
  modifyWard: { id: undefined, loading: false, message: { ...DEFAULT_MSG } }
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
        wardById: { ...response },
        loading: false
      };
    }

    case wardAction.getWard.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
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

    // Modify (Add/Update).
    case wardAction.addWard.REQUEST:
    case wardAction.editWard.REQUEST:
      return {
        ...state,
        modifyWard: { id: null, loading: true, message: { ...DEFAULT_MSG } }
      };
    case wardAction.addWard.SUCCESS:
      return {
        ...state,
        modifyWard: {
          ...state.modifyWard,
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        }
      };
    case wardAction.editWard.SUCCESS:
      return {
        ...state,
        modifyWard: {
          ...state.modifyWard,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case wardAction.addWard.FAILURE:
    case wardAction.editWard.FAILURE:
      return {
        ...state,
        modifyWard: {
          ...state.modifyWard,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear modify data.
    case wardAction.CLEAR_ALL_MODIFY_WARD:
      return {
        ...state,
        wardById: { ...initialState.wardById },
        modifyWard: { id: null, loading: false, message: { ...DEFAULT_MSG } }
      };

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
