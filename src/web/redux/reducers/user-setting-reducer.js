import { userSettingAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  getById: { ...apiState },
  putById: { ...apiState }
};

export default function userSettingReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    case userSettingAction.resetState.type: {
      return initialState;
    }

    // getById
    case userSettingAction.getById.REQUEST: {
      return {
        ...state,
        getById: { ...apiState, loading: true }
      };
    }

    case userSettingAction.getById.SUCCESS: {
      return {
        ...state,
        getById: { ...apiState, result: response }
      };
    }

    case userSettingAction.getById.FAILURE: {
      return {
        ...state,
        getById: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // putById
    case userSettingAction.putById.REQUEST: {
      return {
        ...state,
        putById: { ...apiState, loading: true }
      };
    }

    case userSettingAction.putById.SUCCESS: {
      return {
        ...state,
        putById: { ...apiState, result: response }
      };
    }

    case userSettingAction.putById.FAILURE: {
      return {
        ...state,
        putById: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    case userSettingAction.CLEAN_UPDATE_USER_SETTING_MESSAGE:
      return {
        ...state,
        putById: {
          ...initialState.putById
        }
      };

    default:
      return state;
  }
}
