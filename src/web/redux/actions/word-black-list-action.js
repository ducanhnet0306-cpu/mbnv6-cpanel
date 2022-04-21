import { action, createRequestTypes, utilAction } from '.';
import { wordBlackListServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const wordBlackListAction = {
  addBlackListWord: {
    ...createRequestTypes('WORD_BLACK_LIST_ADD_BLACK_LIST_WORD')
  },
  deleteBlackListWord: {
    ...createRequestTypes('WORD_BLACK_LIST_DELETE_BLACK_LIST_WORD')
  },
  editBlackListWord: {
    ...createRequestTypes('WORD_BLACK_LIST_EDIT_BLACK_LIST_WORD')
  },
  getWordBlackList: {
    ...createRequestTypes('WORD_BLACK_LIST_GET_WORD_BLACK_LIST')
  },
  getBlackListWordById: {
    ...createRequestTypes('WORD_BLACK_LIST_GET_BLACK_LIST_WORD')
  },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = wordBlackListAction.saga;
      const items = [
        saga.watchAddBlackListWord,
        saga.watchDeleteBlackListWord,
        saga.watchEditBlackListWord,
        saga.watchGetBlackListWordById,
        saga.watchGetWordBlackList
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddBlackListWord() {
      yield takeEvery(
        wordBlackListAction.addBlackListWord.REQUEST,
        addBlackListWord
      );
    },

    *watchDeleteBlackListWord() {
      yield takeEvery(
        wordBlackListAction.deleteBlackListWord.REQUEST,
        deleteBlackListWord
      );
    },

    *watchEditBlackListWord() {
      yield takeEvery(
        wordBlackListAction.editBlackListWord.REQUEST,
        editBlackListWord
      );
    },

    *watchGetBlackListWordById() {
      yield takeEvery(
        wordBlackListAction.getBlackListWordById.REQUEST,
        getBlackListWordById
      );
    },

    *watchGetWordBlackList() {
      yield takeEvery(
        wordBlackListAction.getWordBlackList.REQUEST,
        getWordBlackList
      );
    }
  }
};

const addBlackListWord = utilAction.bind(
  wordBlackListAction.addBlackListWord,
  wordBlackListServices.addBlackListWord
);

const deleteBlackListWord = utilAction.bind(
  wordBlackListAction.deleteBlackListWord,
  wordBlackListServices.deleteBlackListWord
);

const editBlackListWord = utilAction.bind(
  wordBlackListAction.editBlackListWord,
  wordBlackListServices.editBlackListWord
);

const getBlackListWordById = utilAction.bind(
  wordBlackListAction.getBlackListWordById,
  wordBlackListServices.getBlackListWordById
);

const getWordBlackList = utilAction.bind(
  wordBlackListAction.getWordBlackList,
  wordBlackListServices.getWordBlackList
);
