import { createRequestTypes, utilAction, action } from '.';
import { postingServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const postingAction = {
  getPostingGroups: { ...createRequestTypes('POSTING_GET_POSTING_GROUPS') },
  CLEAN_MESSAGE: 'POSTING_CLEAN_MESSAGE',
  cleanMessage: () => action(postingAction.CLEAN_MESSAGE, {}),

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = postingAction.saga;
      const items = [saga.watchGetPostingGroups];

      yield utilAction.watchAll(items);
    },

    *watchGetPostingGroups() {
      yield takeEvery(postingAction.getPostingGroups.REQUEST, getPostingGroups);
    }
  }
};

const getPostingGroups = utilAction.bind(
  postingAction.getPostingGroups,
  postingServices.getPostingGroups
);
