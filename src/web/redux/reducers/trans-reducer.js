import { transAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

export const initialState = {
  fromUser: null,
  toUser: null,
  getUserInfo: { ...apiState },
  trans: null,
  transfer: { ...apiState }
};

function transReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // getUserByPhone
    case transAction.getUserByPhone.REQUEST: {
      return {
        ...state,
        getUserInfo: { ...apiState, loading: true }
      };
    }

    case transAction.getUserByPhone.SUCCESS: {
      const { typeUser } = p;
      return {
        ...state,
        getUserInfo: { ...apiState, typeUser },
        [typeUser]: response
      };
    }

    case transAction.getUserByPhone.FAILURE: {
      const { typeUser } = p;
      return {
        ...state,
        getUserInfo: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message },
          typeUser
        }
      };
    }

    // transfer
    case transAction.transfer.REQUEST: {
      return {
        ...state,
        transfer: { ...apiState, loading: true },
        trans: null
      };
    }

    case transAction.transfer.SUCCESS: {
      return {
        ...state,
        transfer: { ...apiState },
        trans: response
      };
    }

    case transAction.transfer.FAILURE: {
      return {
        ...state,
        transfer: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        },
        trans: null
      };
    }

    default:
      return state;
  }
}

export default transReducer;
