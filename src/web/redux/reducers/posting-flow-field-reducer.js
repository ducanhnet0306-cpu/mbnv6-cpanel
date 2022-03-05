import { postingFlowFieldAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  getPostingFlow: { ...apiState },
  getPostingGroup: { ...apiState },
  getPostingFlowFields: { ...apiState },
  deletePostingFlowField: { ...apiState },
  addPostingFlowField: { ...apiState },
  getPostingFlowField: { ...apiState },
  putPostingFlowField: { ...apiState }
};

function postingFlowFieldReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    case postingFlowFieldAction.resetState.type: {
      return initialState;
    }

    // getPostingFlow
    case postingFlowFieldAction.getPostingFlow.REQUEST: {
      return {
        ...state,
        getPostingFlow: { ...apiState, loading: true }
      };
    }

    case postingFlowFieldAction.getPostingFlow.SUCCESS: {
      return {
        ...state,
        getPostingFlow: { ...apiState, result: response }
      };
    }

    case postingFlowFieldAction.getPostingFlow.FAILURE: {
      return {
        ...state,
        getPostingFlow: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getPostingGroup
    case postingFlowFieldAction.getPostingGroup.REQUEST: {
      return {
        ...state,
        getPostingGroup: { ...apiState, loading: true }
      };
    }

    case postingFlowFieldAction.getPostingGroup.SUCCESS: {
      // convert int to string before save to state
      const newReponse = [{ id: '', name: 'Tất cả' }, ...response].map(x => ({
        ...x,
        id: '' + x.id
      }));
      return {
        ...state,
        getPostingGroup: { ...apiState, result: newReponse }
      };
    }

    case postingFlowFieldAction.getPostingGroup.FAILURE: {
      return {
        ...state,
        getPostingGroup: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getPostingFlowFields
    case postingFlowFieldAction.getPostingFlowFields.REQUEST: {
      return {
        ...state,
        getPostingFlowFields: {
          ...apiState,
          loading: true
        }
      };
    }

    case postingFlowFieldAction.getPostingFlowFields.SUCCESS: {
      return {
        ...state,
        getPostingFlowFields: {
          ...apiState,
          result: response
        }
      };
    }

    case postingFlowFieldAction.getPostingFlowFields.FAILURE: {
      return {
        ...state,
        getPostingFlowFields: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // deletePostingFlowField
    case postingFlowFieldAction.deletePostingFlowField.REQUEST: {
      return {
        ...state,
        deletePostingFlowField: { ...apiState, loading: true }
      };
    }

    case postingFlowFieldAction.deletePostingFlowField.SUCCESS: {
      return {
        ...state,
        deletePostingFlowField: { ...apiState, result: response }
      };
    }

    case postingFlowFieldAction.deletePostingFlowField.FAILURE: {
      return {
        ...state,
        deletePostingFlowField: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // addPostingFlowField
    case postingFlowFieldAction.addPostingFlowField.REQUEST: {
      return {
        ...state,
        addPostingFlowField: { ...apiState, loading: true }
      };
    }

    case postingFlowFieldAction.addPostingFlowField.SUCCESS: {
      return {
        ...state,
        addPostingFlowField: { ...apiState, result: response }
      };
    }

    case postingFlowFieldAction.addPostingFlowField.FAILURE: {
      return {
        ...state,
        addPostingFlowField: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getPostingFlowField
    case postingFlowFieldAction.getPostingFlowField.REQUEST: {
      return {
        ...state,
        getPostingFlowField: { ...apiState, loading: true }
      };
    }

    case postingFlowFieldAction.getPostingFlowField.SUCCESS: {
      return {
        ...state,
        getPostingFlowField: { ...apiState, result: response }
      };
    }

    case postingFlowFieldAction.getPostingFlowField.FAILURE: {
      return {
        ...state,
        getPostingFlowField: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // putPostingFlowField
    case postingFlowFieldAction.putPostingFlowField.REQUEST: {
      return {
        ...state,
        putPostingFlowField: { ...apiState, loading: true }
      };
    }

    case postingFlowFieldAction.putPostingFlowField.SUCCESS: {
      return {
        ...state,
        putPostingFlowField: { ...apiState, result: response }
      };
    }

    case postingFlowFieldAction.putPostingFlowField.FAILURE: {
      return {
        ...state,
        putPostingFlowField: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    default:
      return state;
  }
}

export default postingFlowFieldReducer;
