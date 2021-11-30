import { createRequestTypes, utilAction } from './index';

import { action } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { userServices } from '../../services';

export const singleFunctionActions = {
  CLEAN_MESSAGE: 'FUNCTION_CLEAN_MESSAGE',
  IS_ACTIVE: 'FUNCTION_FILTER_IS_ACTIVE'
};

export const functionAction = {
  addFunction: { ...createRequestTypes('FUNCTION_ADD') },
  cleanMessage: () => action(singleFunctionActions.CLEAN_MESSAGE, {}),
  deleteFunctionById: { ...createRequestTypes('FUNCTION_DELETE_BY_ID') },
  editFunctionById: { ...createRequestTypes('FUNCTION_EDIT') },
  getFunctions: { ...createRequestTypes('FUNCTION_GET_ALL') },

  // Saga watchers
  saga: {
    *watchAll() {
      const saga = functionAction.saga;
      const items = [
        saga.watchAddFunction,
        saga.watchGetFunctions,
        saga.watchDeleteFunctionById,
        saga.watchEditFunctionById
      ];
      yield utilAction.watchAll(items);
    },

    *watchAddFunction() {
      yield takeEvery(functionAction.addFunction.REQUEST, addFunction);
    },

    *watchCleanMessage() {
      yield takeEvery(singleFunctionActions.CLEAN_MESSAGE, cleanMessage);
    },

    *watchDeleteFunctionById() {
      yield takeEvery(
        functionAction.deleteFunctionById.REQUEST,
        deleteFunctionById
      );
    },

    *watchGetFunctions() {
      yield takeEvery(functionAction.getFunctions.REQUEST, getFunctions);
    },

    *watchEditFunctionById() {
      yield takeEvery(
        functionAction.editFunctionById.REQUEST,
        editFunctionById
      );
    }
  }
};

const addFunction = utilAction.bind(
  functionAction.addFunction,
  userServices.addFunction
);

const deleteFunctionById = utilAction.bind(
  functionAction.deleteFunctionById,
  userServices.deleteFunctionById
);

const editFunctionById = utilAction.bind(
  functionAction.editFunctionById,
  userServices.editFunctionById
);

const getFunctions = utilAction.bind(
  functionAction.getFunctions,
  userServices.getFunctions
);
