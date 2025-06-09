import { takeEvery } from '@redux-saga/core/effects';
import { action, createRequestTypes, utilAction } from '.';
import { otpServices } from '../../services';

export const otpAction = {
  sendOtp: { ...createRequestTypes('OTP_SEND_OTP') },
  cpanelSendOtp: { ...createRequestTypes('OTP_CPANEL_SEND_OTP') },
  CLEAR_CPANEL_SEND_OTP: 'OTP_CLEAR_CPANEL_SEND_OTP',
  clearCpanelSendOtp: () => action(otpAction.CLEAR_CPANEL_SEND_OTP),
  verifyOtp: { ...createRequestTypes('OTP_VERIFY_OTP') },
  CLEAR_OTP: 'OTP_CLEAR_OTP',
  clearOtp: () => action(otpAction.CLEAR_OTP),
  CLEAR_VERIFY_OTP: 'OTP_CLEAR_VERIFY_OTP',
  clearVerifyOtp: () => action(otpAction.CLEAR_VERIFY_OTP),

  phoneValid: { ...createRequestTypes('OTP_PHONE_VALID') },
  CLEAR_PHONE_VALID: 'OTP_CLEAR_PHONE_VALID',
  clearPhoneValid: () => action(otpAction.CLEAR_PHONE_VALID),

  unlockOtp: { ...createRequestTypes('UNLOCK_OTP') },
  CLEAR_UNLOCK_OTP: 'OTP_CLEAR_UNLOCK_OTP',
  clearUnlockOtp: () => action(otpAction.CLEAR_UNLOCK_OTP),

  saga: {
    *watchAll() {
      const saga = otpAction.saga;
      const items = [
        saga.sendOtp,
        saga.verifyOtp,
        saga.watchCpanelSendOtp,
        saga.watchUnlockOtp,
        saga.watchPhoneValid
      ];
      yield utilAction.watchAll(items);
    },
    *sendOtp() {
      yield takeEvery(otpAction.sendOtp.REQUEST, sendOtp);
    },
    *watchCpanelSendOtp() {
      yield takeEvery(otpAction.cpanelSendOtp.REQUEST, cpanelSendOtp);
    },
    *verifyOtp() {
      yield takeEvery(otpAction.verifyOtp.REQUEST, verifyOtp);
    },
    *watchPhoneValid() {
      yield takeEvery(otpAction.phoneValid.REQUEST, phoneValid);
    },
    *watchUnlockOtp() {
      yield takeEvery(otpAction.unlockOtp.REQUEST, unlockOtp);
    }
  }
};

const sendOtp = utilAction.bind(otpAction.sendOtp, otpServices.sendOtp);

const cpanelSendOtp = utilAction.bind(
  otpAction.cpanelSendOtp,
  otpServices.cpanelSendOtp
);

const verifyOtp = utilAction.bind(otpAction.verifyOtp, otpServices.verifyOtp);

const phoneValid = utilAction.bind(
  otpAction.phoneValid,
  otpServices.phoneValid
);

const unlockOtp = utilAction.bind(otpAction.unlockOtp, otpServices.unlockOtp);
