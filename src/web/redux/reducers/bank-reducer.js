import { bankAction } from 'redux/actions';
import { MSG_TYPES, DEFAULT_MSG } from 'utils';

const initialState = {
  authCaptcha: { loading: false, message: { ...DEFAULT_MSG } }
};
function bankReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    case bankAction.authCaptcha.REQUEST: {
      return {
        ...state,
        authCaptcha: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case bankAction.authCaptcha.SUCCESS: {
      return {
        ...state,
        authCaptcha: {
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response?.message
          }
        }
      };
    }
    case bankAction.authCaptcha.FAILURE: {
      return {
        ...state,
        authCaptcha: {
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }

    case bankAction.CLEAN_MESSAGE_AUTH_CAPTCHA: {
      return {
        ...state,
        authCaptcha: {
          ...state.authCaptcha,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    default:
      return state;
  }
}

export default bankReducer;
