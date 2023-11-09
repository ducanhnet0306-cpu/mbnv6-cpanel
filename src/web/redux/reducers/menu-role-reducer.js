import { menuRoleAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  listOfStatusUsingMenu: [],
  loading: false,
  updateStatus: {
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  message: { ...DEFAULT_MSG }
};

function menuRoleReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
  switch (type) {
    case menuRoleAction.getStatusUsingMenuByRole.REQUEST: {
      return {
        ...state,
        loading: true,
        listOfStatusUsingMenu: []
      };
    }

    case menuRoleAction.getStatusUsingMenuByRole.SUCCESS: {
      const { items } = response;
      return {
        ...state,
        loading: false,
        listOfStatusUsingMenu: items
      };
    }
    case menuRoleAction.getStatusUsingMenuByRole.FAILURE: {
      return {
        ...state,
        loading: false,
        listOfStatusUsingMenu: []
      };
    }

    case menuRoleAction.updateStatusUsingMenuByRole.REQUEST:
      return {
        ...state,
        updateStatus: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case menuRoleAction.updateStatusUsingMenuByRole.SUCCESS: {
      const { message } = response;
      return {
        ...state,
        updateStatus: {
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: message
          }
        }
      };
    }
    case menuRoleAction.updateStatusUsingMenuByRole.FAILURE: {
      return {
        ...state,
        updateStatus: {
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }
    case menuRoleAction.CLEAN_MESSAGE_UPDATE: {
      return {
        ...state,
        updateApproved: {
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case menuRoleAction.CLEAN_MESSAGE: {
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };
    }
    default:
      return state;
  }
}

export default menuRoleReducer;
