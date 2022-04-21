import { takeEvery } from 'redux-saga/effects';
import { action, createRequestTypes, utilAction } from './util-action';
import { messageTypeServices } from 'services';

export const messageTypeAction = {
  CLEAR_MESSAGE: 'MESSAGE_TYPES_CLEAR_MESSAGE',
  getMessageTypes: { ...createRequestTypes('MESSAGE_TYPES_GET_MESSAGE_TYPES') },
  clearMessage: () => action(messageTypeAction.CLEAR_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = messageTypeAction.saga;
      const items = [saga.watchGetMessageTypes];

      yield utilAction.watchAll(items);
    },

    *watchGetMessageTypes() {
      yield takeEvery(
        messageTypeServices.getMessageTypes.request,
        getMessageTypes
      );
    }
  }
};

const getMessageTypes = utilAction.bind(
  messageTypeAction.getMessageTypes,
  messageTypeServices.getMessageTypes
);
