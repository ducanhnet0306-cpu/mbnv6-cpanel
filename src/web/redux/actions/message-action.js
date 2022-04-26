import { takeEvery } from 'redux-saga/effects';
import { action, utilAction } from './util-action';
import { messageServices } from 'services';
import { createRequestTypes } from './util-action';

export const messageAction = {
  CLEAR_MESSAGE: 'MESSAGES_CLEAR_MESSAGE',

  getMessages: { ...createRequestTypes('MESSAGES_GET_MESSAGES') },
  getMessage: { ...createRequestTypes('MESSAGES_GET_MESSAGE') },
  createMessage: { ...createRequestTypes('MESSAGES_CREATE_MESSAGE') },
  updateMessage: { ...createRequestTypes('MESSAGES_UPDATE_MESSAGE') },
  enableMessage: { ...createRequestTypes('MESSAGES_ENABLE_MESSAGE') },
  deleteMessage: { ...createRequestTypes('MESSAGES_DELETE_MESSAGE') },
  clearMessage: () => action(messageAction.CLEAR_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = messageAction.saga;
      const items = [
        saga.watchGetMessages,
        saga.watchCreateMessage,
        saga.watchUpdateMessage,
        saga.watchEnableMessage,
        saga.watchDeleteMessage,
        saga.watchGetMessage
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetMessages() {
      yield takeEvery(messageAction.getMessages.REQUEST, getMessages);
    },

    *watchCreateMessage() {
      yield takeEvery(messageAction.createMessage.REQUEST, createMessage);
    },

    *watchUpdateMessage() {
      yield takeEvery(messageAction.updateMessage.REQUEST, updateMessage);
    },

    *watchGetMessage() {
      yield takeEvery(messageAction.getMessage.REQUEST, getMessage);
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

const createMessage = utilAction.bind(
  messageAction.createMessage,
  messageServices.createMessage
);

const updateMessage = utilAction.bind(
  messageAction.updateMessage,
  messageServices.updateMessage
);

const enableMessage = utilAction.bind(
  messageAction.enableMessage,
  messageServices.enableMessage
);

const deleteMessage = utilAction.bind(
  messageAction.deleteMessage,
  messageServices.deleteMessage
);

const getMessage = utilAction.bind(
  messageAction.getMessage,
  messageServices.getMessage
);
