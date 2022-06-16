import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { userSettingService } from 'services';
import { action } from './util-action';

export const userSettingAction = {
  resetState: { type: 'USER_SETTING_INIT' },
  CLEAN_UPDATE_USER_SETTING_MESSAGE:
    'USER_SETTING_CLEAN_UPDATE_USER_SETTING_MESSAGE',
  cleanUpdateUserSettingMessage: () =>
    action(userSettingAction.CLEAN_UPDATE_USER_SETTING_MESSAGE, {}),
  getById: { ...createRequestTypes('USER_SETTING_GET_BY_ID') },
  putById: { ...createRequestTypes('USER_SETTING_PUT_BY_ID') },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = userSettingAction.saga;
      const items = [saga.watchGetById, saga.watchPutById];

      yield utilAction.watchAll(items);
    },

    *watchGetById() {
      yield takeEvery(userSettingAction.getById.REQUEST, getById);
    },

    *watchPutById() {
      yield takeEvery(userSettingAction.putById.REQUEST, putById);
    }
  }
};

const getById = utilAction.bind(
  userSettingAction.getById,
  userSettingService.getById
);

const putById = utilAction.bind(
  userSettingAction.putById,
  userSettingService.putById
);
