import { takeEvery } from 'redux-saga/effects';
import { action, utilAction } from './util-action';
import { messageGroupServices } from 'services';
import { createRequestTypes } from './util-action';

export const messageGroupAction = {
  CLEAR_MESSAGE: 'MESSAGE_GROUP_CLEAR_MESSAGE_GROUPS',

  getMessageGroups: {
    ...createRequestTypes('MESSAGE_GROUP_GET_MESSAGE_GROUPS')
  },
  getTotalMessageGroups: {
    ...createRequestTypes('MESSAGE_GROUP_GET_TOTAL_MESSAGE_GROUPS')
  },
  createMessageGroup: {
    ...createRequestTypes('MESSAGE_GROUP_CREATE_MESSAGE_GROUP')
  },
  updateMessageTypeIdsMessageGroup: {
    ...createRequestTypes('MESSAGE_GROUP_UPDATE_MESSAGE_TYPE_IDS_MESSAGE_GROUP')
  },
  deleteMessageGroup: {
    ...createRequestTypes('MESSAGE_GROUP_DELETE_MESSAGE_GROUP')
  },
  updateMessageGroup: {
    ...createRequestTypes('MESSAGE_GROUP_UPDATE_MESSAGE_GROUP')
  },
  cleanMessage: () => action(messageGroupAction.CLEAR_MESSAGE, {}),

  saga: {
    *watchAll() {
      const saga = messageGroupAction.saga;
      const items = [
        saga.watchGetMessageGroups,
        saga.watchGetTotalMessageGroups,
        saga.watchCreateMessageGroup,
        saga.watchUpdateMessageTypeIdsMessageGroup,
        saga.watchDeleteMessageGroup,
        saga.watchUpdateMessageGroup
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetMessageGroups() {
      yield takeEvery(
        messageGroupAction.getMessageGroups.REQUEST,
        getMessageGroups
      );
    },

    *watchGetTotalMessageGroups() {
      yield takeEvery(
        messageGroupAction.getTotalMessageGroups.REQUEST,
        getTotalMessageGroups
      );
    },

    *watchCreateMessageGroup() {
      yield takeEvery(
        messageGroupAction.createMessageGroup.REQUEST,
        createMessageGroup
      );
    },

    *watchUpdateMessageTypeIdsMessageGroup() {
      yield takeEvery(
        messageGroupAction.updateMessageTypeIdsMessageGroup.REQUEST,
        updateMessageTypeIdsMessageGroup
      );
    },

    *watchDeleteMessageGroup() {
      yield takeEvery(
        messageGroupAction.deleteMessageGroup.REQUEST,
        deleteMessageGroup
      );
    },

    *watchUpdateMessageGroup() {
      yield takeEvery(
        messageGroupAction.updateMessageGroup.REQUEST,
        updateMessageGroup
      );
    }
  }
};

const getMessageGroups = utilAction.bind(
  messageGroupAction.getMessageGroups,
  messageGroupServices.getMessageGroups
);
const getTotalMessageGroups = utilAction.bind(
  messageGroupAction.getTotalMessageGroups,
  messageGroupServices.getTotalMessageGroups
);

const createMessageGroup = utilAction.bind(
  messageGroupAction.createMessageGroup,
  messageGroupServices.createMessageGroups
);

const updateMessageTypeIdsMessageGroup = utilAction.bind(
  messageGroupAction.updateMessageTypeIdsMessageGroup,
  messageGroupServices.updateMessageTypeIdsMessageGroups
);

const deleteMessageGroup = utilAction.bind(
  messageGroupAction.deleteMessageGroup,
  messageGroupServices.deleteMessageGroups
);

const updateMessageGroup = utilAction.bind(
  messageGroupAction.updateMessageGroup,
  messageGroupServices.updateMessageGroups
);
