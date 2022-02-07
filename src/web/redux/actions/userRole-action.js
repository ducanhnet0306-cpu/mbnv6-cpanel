import { createRequestTypes, utilAction } from './index';
import { action } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { userServices } from '../../services';

export const userRoleAction = {
  addUserRole: { ...createRequestTypes('USERROLE_ADD') },
  deleteUserRole: { ...createRequestTypes('USERROLE_DELETE') },
  getRolesByUserId: { ...createRequestTypes('USERROLE_GET_ROLES') },

  CLEAN_MESSAGE: 'USERROLE_CLEAN_MESSAGE',
  cleanMessage: () => action(userRoleAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = userRoleAction.saga;
      const items = [
        saga.watchAddUserRole,
        saga.watchdeleteUserRole,
        saga.watchGetRolesByUserId
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddUserRole() {
      yield takeEvery(userRoleAction.addUserRole.REQUEST, addUserRole);
    },

    *watchdeleteUserRole() {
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
