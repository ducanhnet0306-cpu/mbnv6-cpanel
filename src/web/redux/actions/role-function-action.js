import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { roleFunctionServices } from 'services';

export const roleFunctionAction = {
  addFunctionToRole: { ...createRequestTypes('ROLE_FUNCTION_ADD_FUNCTION') },
  getFunctionsByRoleId: {
    ...createRequestTypes('ROLE_FUNCTION_GET_FUNCTIONS')
  },
  removeFunctionFromRole: {
    ...createRequestTypes('ROLE_FUNCTION_REMOVE_FUNCTION')
  },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = roleFunctionAction.saga;
      const items = [
        saga.watchAddFunctionToRole,
        saga.watchGetFunctionsByRoleId,
        saga.watchRemoveFunctionFromRole
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddFunctionToRole() {
      yield takeEvery(
        roleFunctionAction.addFunctionToRole.REQUEST,
        addFunctionToRole
      );
    },

    *watchGetFunctionsByRoleId() {
      yield takeEvery(
        roleFunctionAction.getFunctionsByRoleId.REQUEST,
        getFunctionsByRoleId
      );
    },

    *watchRemoveFunctionFromRole() {
      yield takeEvery(
        roleFunctionAction.removeFunctionFromRole.REQUEST,
        removeFunctionFromRole
      );
    }
  }
};

const addFunctionToRole = utilAction.bind(
  roleFunctionAction.addFunctionToRole,
  roleFunctionServices.addFunctionToRole
);

const getFunctionsByRoleId = utilAction.bind(
  roleFunctionAction.getFunctionsByRoleId,
  roleFunctionServices.getFunctionsByRoleId
);

const removeFunctionFromRole = utilAction.bind(
  roleFunctionAction.removeFunctionFromRole,
  roleFunctionServices.removeFunctionFromRole
);
