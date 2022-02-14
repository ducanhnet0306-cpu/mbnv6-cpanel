import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { roleServices } from 'services';

export const roleAction = {
  addRole: { ...createRequestTypes('ROLE_ADD') },
  deleteRole: { ...createRequestTypes('ROLE_DELETE') },
  editRole: { ...createRequestTypes('ROLE_EDIT') },
  getRole: { ...createRequestTypes('ROLE_GET_ROLE') },
  getRoles: { ...createRequestTypes('ROLE_GET_ROLES') },
  getUsersByRoleId: { ...createRequestTypes('ROLE_GET_USERS') },

  CLEAN_MESSAGE: 'ROLE_CLEAN_MESSAGE',
  cleanMessage: () => action(roleAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = roleAction.saga;
      const items = [
        saga.watchAddRole,
        saga.watchDeleteRole,
        saga.watchEditRole,
        saga.watchGetRole,
        saga.watchGetRoles,
        saga.watchGetUsersByRoleId
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddRole() {
      yield takeEvery(roleAction.addRole.REQUEST, addRole);
    },

    *watchDeleteRole() {
      yield takeEvery(roleAction.deleteRole.REQUEST, deleteRole);
    },

    *watchEditRole() {
      yield takeEvery(roleAction.editRole.REQUEST, editRole);
    },

    *watchGetRole() {
      yield takeEvery(roleAction.getRole.REQUEST, getRole);
    },

    *watchGetRoles() {
      yield takeEvery(roleAction.getRoles.REQUEST, getRoles);
    },

    *watchGetUsersByRoleId() {
      yield takeEvery(roleAction.getUsersByRoleId.REQUEST, getUsersByRoleId);
    },

    *watchCleanMessage() {
      yield takeEvery(roleAction.CLEAN_MESSAGE, cleanMessage);
    }
  }
};

const addRole = utilAction.bind(roleAction.addRole, roleServices.addRole);

const deleteRole = utilAction.bind(
  roleAction.deleteRole,
  roleServices.deleteRole
);

const editRole = utilAction.bind(roleAction.editRole, roleServices.editRole);

const getRole = utilAction.bind(roleAction.getRole, roleServices.getRole);

const getRoles = utilAction.bind(roleAction.getRoles, roleServices.getRoles);

const getUsersByRoleId = utilAction.bind(
  roleAction.getUsersByRoleId,
  roleServices.getUsersByRoleId
);
