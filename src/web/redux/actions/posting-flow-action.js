import { takeEvery } from '@redux-saga/core/effects';
import { postingFlowServices } from 'services';
import { action, createRequestTypes, utilAction } from '.';

export const postingFlowAction = {
  getPostingFlows: { ...createRequestTypes('POSTING_FLOW_GET_POSTING_FLOWS') },
  CLEAR_GET_POSTING_FLOWS_MESSAGE:
    'POSTING_FLOW_CLEAR_GET_POSTING_FLOWS_MESSAGE',
  clearGetPostingFlowsMessage: () =>
    action(postingFlowAction.CLEAR_GET_POSTING_FLOWS_MESSAGE),
  deletePostingFlow: {
    ...createRequestTypes('POSTING_FLOW_DELETE_POSTING_FLOW')
  },
  CLEAR_DELETE_POSTING_FLOW_MESSAGE:
    'POSTING_FLOW_CLEAR_DELETE_POSTING_FLOW_MESSAGE',
  clearDeletePostingFlowMessage: () =>
    action(postingFlowAction.CLEAR_DELETE_POSTING_FLOW_MESSAGE),

  saga: {
    *watchAll() {
      const saga = postingFlowAction.saga;
      const items = [saga.watchGetPostingFlows, saga.watchDeletePostingFlow];
      yield utilAction.watchAll(items);
    },

    *watchGetPostingFlows() {
      yield takeEvery(
        postingFlowAction.getPostingFlows.REQUEST,
        getPostingFlows
      );
    },

    *watchDeletePostingFlow() {
      yield takeEvery(
        postingFlowAction.deletePostingFlow.REQUEST,
        deletePostingFlow
      );
    }
  }
};

const getPostingFlows = utilAction.bind(
  postingFlowAction.getPostingFlows,
  postingFlowServices.getPostingFlows
);

const deletePostingFlow = utilAction.bind(
  postingFlowAction.deletePostingFlow,
  postingFlowServices.deletePostingFlow
);
