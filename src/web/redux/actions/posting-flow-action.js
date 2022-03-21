import { takeEvery } from '@redux-saga/core/effects';
import { postingFlowServices } from 'services';
import { action, createRequestTypes, utilAction } from '.';

export const postingFlowAction = {
  getPostingFlows: { ...createRequestTypes('POSTING_FLOW_GET_POSTING_FLOWS') },
  CLEAR_GET_POSTING_FLOWS_MESSAGE:
    'POSTING_FLOW_CLEAR_GET_POSTING_FLOWS_MESSAGE',
  clearGetPostingFlowsMessage: () =>
    action(postingFlowAction.CLEAR_GET_POSTING_FLOWS_MESSAGE),
  CLEAR_GET_POSTING_FLOW_MESSAGE: 'POSTING_FLOW_CLEAR_GET_POSTING_FLOW_MESSAGE',
  clearGetPostingFlowMessage: () =>
    action(postingFlowAction.CLEAR_GET_POSTING_FLOW_MESSAGE),
  deletePostingFlow: {
    ...createRequestTypes('POSTING_FLOW_DELETE_POSTING_FLOW')
  },
  CLEAR_DELETE_POSTING_FLOW_MESSAGE:
    'POSTING_FLOW_CLEAR_DELETE_POSTING_FLOW_MESSAGE',
  clearDeletePostingFlowMessage: () =>
    action(postingFlowAction.CLEAR_DELETE_POSTING_FLOW_MESSAGE),
  getPostingFlow: { ...createRequestTypes('POSTING_FLOW_GET_POSTING_FLOW') },
  addPostingFlow: { ...createRequestTypes('POSTING_FLOW_ADD_POSTING_FLOW') },
  updatePostingFlow: {
    ...createRequestTypes('POSTING_FLOW_UPDATE_POSTING_FLOW')
  },
  CLEAR_MODIFY_POSTING_FLOW_MESSAGE:
    'POSTING_FLOW_CLEAR_MODIFY_POSTING_FLOW_MESSAGE',
  clearModifyPostingFLowMessage: () =>
    action(postingFlowAction.CLEAR_MODIFY_POSTING_FLOW_MESSAGE),
  CLEAR_POSTING_FLOW: 'POSTING_FLOW_CLEAR_POSTING_FLOW',
  clearPostingFlow: () => action(postingFlowAction.CLEAR_POSTING_FLOW),
  CLEAR_ALL_GET_POSTING_FLOWS: 'POSTING_FLOW_CLEAR_ALL_GET_POSTING_FLOWS',
  clearAllGetPostingFlows: () =>
    action(postingFlowAction.CLEAR_ALL_GET_POSTING_FLOWS),

  saga: {
    *watchAll() {
      const saga = postingFlowAction.saga;
      const items = [
        saga.watchGetPostingFlows,
        saga.watchDeletePostingFlow,
        saga.watchGetPostingFlow,
        saga.watchAddPostingFlow,
        saga.watchUpdatePostingFlow
      ];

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
    },

    *watchGetPostingFlow() {
      yield takeEvery(postingFlowAction.getPostingFlow.REQUEST, getPostingFlow);
    },

    *watchAddPostingFlow() {
      yield takeEvery(postingFlowAction.addPostingFlow.REQUEST, addPostingFlow);
    },

    *watchUpdatePostingFlow() {
      yield takeEvery(
        postingFlowAction.updatePostingFlow.REQUEST,
        updatePostingFlow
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

const addPostingFlow = utilAction.bind(
  postingFlowAction.addPostingFlow,
  postingFlowServices.addPostingFlow
);

const updatePostingFlow = utilAction.bind(
  postingFlowAction.updatePostingFlow,
  postingFlowServices.updatePostingFlow
);

const getPostingFlow = utilAction.bind(
  postingFlowAction.getPostingFlow,
  postingFlowServices.getPostingFlow
);
