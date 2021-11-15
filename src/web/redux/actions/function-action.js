import { createRequestTypes, utilAction } from './index';

import { action } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { userServices } from '../../services';

export const singleFunctionActions = {
  CLEAN_MESSAGE: 'FUNCTION_CLEAN_MESSAGE',
  IS_ACTIVE: 'FUNCTION_FILTER_IS_ACTIVE'
};

export const functionAction = {
  getFunctions: { ...createRequestTypes('FUNCTION_GET_ALL') },
  deleteFunctionById: { ...createRequestTypes('FUNCTION_DELETE_BY_ID') },
  cleanMessage: () => action(singleFunctionActions.CLEAN_MESSAGE, {}),
  filterIsActive: p => action(singleFunctionActions.IS_ACTIVE, { p }),

  // Saga watchers
  saga: {
    *watchAll() {
      const saga = functionAction.saga;
      const items = [saga.watchGetFunctions, saga.watchDeleteFunctionById];
      yield utilAction.watchAll(items);
    },

    *watchGetFunctions() {
      yield takeEvery(functionAction.getFunctions.REQUEST, getFunctions);
    },

    *watchDeleteFunctionById() {
      yield takeEvery(
        functionAction.deleteFunctionById.REQUEST,
        deleteFunctionById
      );
    },

    *watchCleanMessage() {
      yield takeEvery(singleFunctionActions.CLEAN_MESSAGE, cleanMessage);
    },

    *watchIsFilter() {
      yield takeEvery(singleFunctionActions.IS_ACTIVE, filterIsActive);
    }
  }
};

const getFunctions = utilAction.bind(
  functionAction.getFunctions,
  userServices.getFunctions
);
const deleteFunctionById = utilAction.bind(
  functionAction.deleteFunctionById,
  userServices.deleteFunctionById
);
