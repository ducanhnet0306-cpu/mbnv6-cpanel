import { takeEvery } from 'redux-saga/effects';
import { action, utilAction } from './util-action';
import { messageServices } from 'services';
import { createRequestTypes } from './util-action';

export const messageAction = {
  CLEAR_MESSAGE: 'MESSAGES_CLEAR_MESSAGE',

  getMessages: { ...createRequestTypes('MESSAGES_GET_MESSAGES') },
  enableMessage: { ...createRequestTypes('MESSAGES_ENABLE_MESSAGE') },
  deleteMessage: { ...createRequestTypes('MESSAGES_DELETE_MESSAGE') },
  clearMessage: () => action(messageAction.CLEAR_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = messageAction.saga;
      const items = [
        saga.watchGetMessages,
        saga.watchEnableMessage,
        saga.watchDeleteMessage
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetMessages() {
      yield takeEvery(messageAction.getMessages.REQUEST, getMessages);
    },

    *watchEnableMessage() {
      yield takeEvery(messageAction.enableMessage.REQUEST, enableMessage);
    },

    *watchDeleteMessage() {
      yield takeEvery(messageAction.deleteMessage.REQUEST, deleteMessage);
    }
  }
};

const getMessages = utilAction.bind(
  messageAction.getMessages,
  messageServices.getMessages
);

const enableMessage = utilAction.bind(
  messageAction.enableMessage,
  messageServices.enableMessage
);

const deleteMessage = utilAction.bind(
  messageAction.deleteMessage,
  messageServices.deleteMessage
);
