import { action, createRequestTypes, utilAction } from '.';
import { functionServices } from '../../services';
import { takeEvery } from 'redux-saga/effects';

export const singleFunctionActions = {
  CLEAN_MESSAGE: 'FUNCTION_CLEAN_MESSAGE'
};

export const functionAction = {
  addFunction: { ...createRequestTypes('FUNCTION_ADD_FUNCTION') },
  cleanMessage: () => action(singleFunctionActions.CLEAN_MESSAGE, {}),
  deleteFunction: { ...createRequestTypes('FUNCTION_DELETE_FUNCTION') },
  editFunction: { ...createRequestTypes('FUNCTION_EDIT_FUNCTION') },
  getFunction: { ...createRequestTypes('FUNCTION_GET_FUNCTION') },
  getFunctions: { ...createRequestTypes('FUNCTION_GET_FUNCTIONS') },
  getRolesByFunctionId: { ...createRequestTypes('FUNCTION_GET_ROLES') },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = functionAction.saga;
      const items = [
        saga.watchAddFunction,
        saga.watchDeleteFunction,
        saga.watchEditFunction,
        saga.watchGetFunction,
        saga.watchGetFunctions,
        saga.watchGetRolesByFunctionID
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddFunction() {
      yield takeEvery(functionAction.addFunction.REQUEST, addFunction);
    },

    *watchDeleteFunction() {
      yield takeEvery(functionAction.deleteFunction.REQUEST, deleteFunction);
    },

    *watchEditFunction() {
      yield takeEvery(functionAction.editFunction.REQUEST, editFunction);
    },

    *watchGetFunction() {
      yield takeEvery(functionAction.getFunction.REQUEST, getFunction);
    },

    *watchGetFunctions() {
      yield takeEvery(functionAction.getFunctions.REQUEST, getFunctions);
    },

    *watchGetRolesByFunctionID() {
      yield takeEvery(
        functionAction.getRolesByFunctionId.REQUEST,
        getRolesByFunctionId
      );
    }
  }
};

const addFunction = utilAction.bind(
  functionAction.addFunction,
  functionServices.addFunction
);

const deleteFunction = utilAction.bind(
  functionAction.deleteFunction,
  functionServices.deleteFunction
);

const editFunction = utilAction.bind(
  functionAction.editFunction,
  functionServices.editFunction
);

const getFunction = utilAction.bind(
  functionAction.getFunction,
  functionServices.getFunction
);

const getFunctions = utilAction.bind(
  functionAction.getFunctions,
  functionServices.getFunctions
);

const getRolesByFunctionId = utilAction.bind(
  functionAction.getRolesByFunctionId,
  functionServices.getRolesByFunctionId
);
