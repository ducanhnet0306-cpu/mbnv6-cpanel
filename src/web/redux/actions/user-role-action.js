import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { userServices } from '../../services';

export const userRoleAction = {
  addUserRole: { ...createRequestTypes('USER_ROLE_ADD') },
  deleteUserRole: { ...createRequestTypes('USER_ROLE_DELETE') },
  getRolesByUserId: { ...createRequestTypes('USER_ROLE_GET_ROLES') },

  CLEAN_MESSAGE: 'USER_ROLE_CLEAN_MESSAGE',
  cleanMessage: () => action(userRoleAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = userRoleAction.saga;
      const items = [
        saga.watchAddUserRole,
        saga.watchDeleteUserRole,
        saga.watchGetRolesByUserId
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddUserRole() {
      yield takeEvery(userRoleAction.addUserRole.REQUEST, addUserRole);
    },

    *watchDeleteUserRole() {
      yield takeEvery(userRoleAction.deleteUserRole.REQUEST, deleteUserRole);
    },

    *watchGetRolesByUserId() {
      yield takeEvery(
        userRoleAction.getRolesByUserId.REQUEST,
        getRolesByUserId
      );
    },

    *watchCleanMessage() {
      yield takeEvery(userRoleAction.CLEAN_MESSAGE, cleanMessage);
    }
  }
};

const addUserRole = utilAction.bind(
  userRoleAction.addUserRole,
  userServices.addUserRole
);

const deleteUserRole = utilAction.bind(
  userRoleAction.deleteUserRole,
  userServices.deleteUserRole
);

const getRolesByUserId = utilAction.bind(
  userRoleAction.getRolesByUserId,
  userServices.getRolesByUserId
);
