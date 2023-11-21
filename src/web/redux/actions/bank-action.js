import { bankServices } from 'services';
import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';

export const bankAction = {
  authCaptcha: {
    ...createRequestTypes('BANK_GET_AUTH_CAPTCHA')
  },
  CLEAN_MESSAGE_AUTH_CAPTCHA: 'BANK_CLEAN_MESSAGE_AUTH_CAPTCHA',
  cleanMessageAuthCaptcha: () => action(bankAction.CLEAN_MESSAGE_AUTH_CAPTCHA),
  saga: {
    *watchAll() {
      const saga = bankAction.saga;
      const items = [saga.watchAuthCaptcha];
      yield utilAction.watchAll(items);
    },
    *watchAuthCaptcha() {
      yield takeEvery(bankAction.authCaptcha.REQUEST, authCaptcha);
    }
  }
};

const authCaptcha = utilAction.bind(
  bankAction.authCaptcha,
  bankServices.authCaptcha
);
