import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { postingFlowFieldServices } from 'services';

export const postingFlowFieldAction = {
  resetState: { type: 'POSTING_FLOW_FIELD_INIT' },
  getPostingFlow: { ...createRequestTypes('POSTING_FLOW_FIELD_GET_FLOW') },
  getPostingGroup: { ...createRequestTypes('POSTING_FLOW_FIELD_GET_GROUP') },
  getPostingFlowFields: { ...createRequestTypes('POSTING_FLOW_FIELD_GET') },
  deletePostingFlowField: {
    ...createRequestTypes('POSTING_FLOW_FIELD_DELETE')
  },
  addPostingFlowField: { ...createRequestTypes('POSTING_FLOW_FIELD_ADD') },

  getPostingFlowField: {
    ...createRequestTypes('POSTING_FLOW_FIELD_GET_SINGLE')
  },
  putPostingFlowField: { ...createRequestTypes('POSTING_FLOW_FIELD_PUT') },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = postingFlowFieldAction.saga;
      const items = [
        saga.watchGetPostingFlow,
        saga.watchGetPostingGroup,
        saga.watchGetPostingFlowFields,
        saga.watchDeletePostingFlowField,
        saga.watchAddPostingFlowField,
        saga.watchGetPostingFlowField,
        saga.watchPutPostingFlowField
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetPostingFlow() {
      yield takeEvery(
        postingFlowFieldAction.getPostingFlow.REQUEST,
        getPostingFlow
      );
    },

    *watchGetPostingGroup() {
      yield takeEvery(
        postingFlowFieldAction.getPostingGroup.REQUEST,
        getPostingGroup
      );
    },

    *watchGetPostingFlowFields() {
      yield takeEvery(
        postingFlowFieldAction.getPostingFlowFields.REQUEST,
        getPostingFlowFields
      );
    },

    *watchDeletePostingFlowField() {
      yield takeEvery(
        postingFlowFieldAction.deletePostingFlowField.REQUEST,
        deletePostingFlowField
      );
    },

    *watchAddPostingFlowField() {
      yield takeEvery(
        postingFlowFieldAction.addPostingFlowField.REQUEST,
        addPostingFlowField
      );
    },

    *watchGetPostingFlowField() {
      yield takeEvery(
        postingFlowFieldAction.getPostingFlowField.REQUEST,
        getPostingFlowField
      );
    },

    *watchPutPostingFlowField() {
      yield takeEvery(
        postingFlowFieldAction.putPostingFlowField.REQUEST,
        putPostingFlowField
      );
    }
  }
};

const getPostingFlow = utilAction.bind(
  postingFlowFieldAction.getPostingFlow,
  postingFlowFieldServices.getPostingFlow
);

const getPostingGroup = utilAction.bind(
  postingFlowFieldAction.getPostingGroup,
  postingFlowFieldServices.getPostingGroup
);

const getPostingFlowFields = utilAction.bind(
  postingFlowFieldAction.getPostingFlowFields,
  postingFlowFieldServices.getPostingFlowFields
);

const deletePostingFlowField = utilAction.bind(
  postingFlowFieldAction.deletePostingFlowField,
  postingFlowFieldServices.deletePostingFlowField
);

const addPostingFlowField = utilAction.bind(
  postingFlowFieldAction.addPostingFlowField,
  postingFlowFieldServices.addPostingFlowField
);

const getPostingFlowField = utilAction.bind(
  postingFlowFieldAction.getPostingFlowField,
  postingFlowFieldServices.getPostingFlowField
);

const putPostingFlowField = utilAction.bind(
  postingFlowFieldAction.putPostingFlowField,
  postingFlowFieldServices.putPostingFlowField
);
