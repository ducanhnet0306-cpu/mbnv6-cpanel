import { createRequestTypes, utilAction, action } from '.';
import { postingFieldServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const postingfieldAction = {
  getPostingfields: { ...createRequestTypes('POSTINGFIELD_GET_POSTINGFIELDS') },
  CLEAN_MESSAGE: 'POSTINGFIELD_CLEAN_MESSAGE',
  cleanMessage: () => action(postingfieldAction.CLEAN_MESSAGE, {}),
  deletePostingfield: {
    ...createRequestTypes('POSTINGFIELD_DELETE_POSTINGFIELD')
  },
  getPostingfieldById: {
    ...createRequestTypes('POSTINGFIELD_GET_POSTINGFIELD_BY_ID')
  },
  editPostingfieldById: {
    ...createRequestTypes('POSTINGFIELD_PUT_POSTINGFIELD_BY_ID')
  },
  addPostingfield: { ...createRequestTypes('POSTINGFIELD_POST_POSTINGFIELD') },

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = postingfieldAction.saga;
      const items = [
        saga.watchGetPostingfields,
        saga.watchDeletePostingfield,
        saga.watchGetPostingfieldById,
        saga.watchEditPostingfieldById,
        saga.watchAddPostingfield
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetPostingfields() {
      yield takeEvery(
        postingfieldAction.getPostingfields.REQUEST,
        getPostingfields
      );
    },
    *watchDeletePostingfield() {
      yield takeEvery(
        postingfieldAction.deletePostingfield.REQUEST,
        deletePostingfield
      );
    },
    *watchGetPostingfieldById() {
      yield takeEvery(
        postingfieldAction.getPostingfieldById.REQUEST,
        getPostingfieldById
      );
    },
    *watchEditPostingfieldById() {
      yield takeEvery(
        postingfieldAction.editPostingfieldById.REQUEST,
        editPostingfieldById
      );
    },
    *watchAddPostingfield() {
      yield takeEvery(
        postingfieldAction.addPostingfield.REQUEST,
        addPostingfield
      );
    }
  }
};

const getPostingfields = utilAction.bind(
  postingfieldAction.getPostingfields,
  postingFieldServices.getPostingfields
);

const deletePostingfield = utilAction.bind(
  postingfieldAction.deletePostingfield,
  postingFieldServices.deletePostingfield
);

const getPostingfieldById = utilAction.bind(
  postingfieldAction.getPostingfieldById,
  postingFieldServices.getPostingfieldById
);

const editPostingfieldById = utilAction.bind(
  postingfieldAction.editPostingfieldById,
  postingFieldServices.editPostingfieldById
);

const addPostingfield = utilAction.bind(
  postingfieldAction.addPostingfield,
  postingFieldServices.addPostingfield
);
