import { DEFAULT_MSG, MSG_TYPES } from 'utils';
import { otpAction } from '../actions';

const defaultSendOtp = {
  loading: false,
  response: undefined,
  error: undefined
};

const defaultVerifyOtp = {
  loading: false,
  otpVerify: undefined,
  error: undefined
};

const initialState = {
  sendOtp: { ...defaultSendOtp },
  cpanelSendOtp: { loading: false, message: { ...MSG_TYPES } },
  verifyOtp: { ...defaultVerifyOtp },
  phoneValid: { loading: false, message: { ...DEFAULT_MSG } },
  unlockOtp: { loading: false, message: { ...DEFAULT_MSG } }
};

export default function otpReducer(state = initialState, action) {
  const resp = action.response || {};
  switch (action.type) {
    // Send otp.
    case otpAction.sendOtp.REQUEST:
      return {
        ...state,
        sendOtp: {
          loading: true,
          response: undefined,
          error: undefined
        }
      };
    case otpAction.sendOtp.SUCCESS:
      return {
        ...state,
        sendOtp: { ...state.sendOtp, loading: false, response: resp }
      };
    case otpAction.sendOtp.FAILURE:
      return {
        ...state,
        sendOtp: { ...state.sendOtp, loading: false, error: action.error }
      };

    // Clear otp.
    case otpAction.CLEAR_OTP:
      return { ...state, sendOtp: { ...defaultSendOtp } };

    // Verify otp.
    case otpAction.verifyOtp.REQUEST:
      return {
        ...state,
        verifyOtp: {
          loading: true,
          otpVerify: undefined,
          error: undefined
        }
      };
    case otpAction.verifyOtp.SUCCESS:
      return {
        ...state,
        verifyOtp: {
          ...state.verifyOtp,
          loading: false,
          otpVerify: resp.otp_verify
        }
      };
    case otpAction.verifyOtp.FAILURE:
      return {
        ...state,
        verifyOtp: { ...state.verifyOtp, loading: false, error: action.error }
      };

    // Clear otp verify.
    case otpAction.CLEAR_VERIFY_OTP:
      return { ...state, verifyOtp: { ...defaultVerifyOtp } };

    // Send otp for cpanel.
    case otpAction.cpanelSendOtp.REQUEST:
      return {
        ...state,
        cpanelSendOtp: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case otpAction.cpanelSendOtp.SUCCESS:
      return {
        ...state,
        cpanelSendOtp: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case otpAction.cpanelSendOtp.FAILURE:
      return {
        ...state,
        cpanelSendOtp: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear send otp for cpanel.
    case otpAction.CLEAR_CPANEL_SEND_OTP:
      return {
        ...state,
        cpanelSendOtp: { loading: false, message: { ...DEFAULT_MSG } }
      };

    // Check phone valid to send otp.
    case otpAction.phoneValid.REQUEST:
      return {
        ...state,
        phoneValid: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case otpAction.phoneValid.SUCCESS:
      return {
        ...state,
        phoneValid: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case otpAction.phoneValid.FAILURE:
      return {
        ...state,
        phoneValid: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear check phone valid to send otp message.
    case otpAction.CLEAR_PHONE_VALID:
      return {
        ...state,
        phoneValid: { loading: false, message: { ...DEFAULT_MSG } }
      };

    // Unlock otp.
    case otpAction.unlockOtp.REQUEST:
      return {
        ...state,
        unlockOtp: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case otpAction.unlockOtp.SUCCESS:
      return {
        ...state,
        unlockOtp: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case otpAction.unlockOtp.FAILURE:
      return {
        ...state,
        unlockOtp: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear check phone valid to send otp message.
    case otpAction.CLEAR_UNLOCK_OTP:
      return {
        ...state,
        unlockOtp: { loading: false, message: { ...DEFAULT_MSG } }
      };

    default:
      return state;
  }
}
