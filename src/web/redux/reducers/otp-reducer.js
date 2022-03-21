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
  verifyOtp: { ...defaultVerifyOtp }
};

export default function otpReducer(state = initialState, action) {
  const res = action.response || {};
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
        sendOtp: { ...state.sendOtp, loading: false, response: res }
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
          otpVerify: res.otp_verify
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

    default:
      return state;
  }
}
