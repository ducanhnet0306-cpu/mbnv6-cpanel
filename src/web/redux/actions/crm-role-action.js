import { takeEvery } from 'redux-saga/effects';
import { crmRoleService } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

const PREFIX = 'CRM_ROLES_';

export const crmRoleAction = {
  getCrmRoles: { ...createRequestTypes(PREFIX + 'GET_CRM_ROLES') },
  getCrmRolesByManageId: {
    ...createRequestTypes('CRM_ROLES_GET_CRM_ROLES_BY_MANAGE_ID')
  },

  CLEAN_MESSAGE: PREFIX + 'CLEAN_MESSAGE',
  cleanMessage: () => action(crmRoleAction.CLEAN_MESSAGE),

  PUSH_CRM_ROLE_CONFIG: PREFIX + 'UPDATE_CRM_ROLES_LISTING',
  pushCrmRoleConfig: p => action(crmRoleAction.PUSH_CRM_ROLE_CONFIG, { p }),

  addCrmRole: { ...createRequestTypes(PREFIX + 'ADD_CRM_ROLE') },
  updateCrmRole: { ...createRequestTypes(PREFIX + 'UPDATE_CRM_ROLE') },
  deleteCrmRole: { ...createRequestTypes(PREFIX + 'DELETE_CRM_ROLE') },
  changeStatusCrmRole: {
    ...createRequestTypes(PREFIX + 'CHANGE_STATUS_CRM_ROLE')
  },
  TOGGLE_MODAL_ADD_CHILD: PREFIX + 'TOGGLE_MODAL_ADD_CHILD',
  toggleModalAddChild: p => action(crmRoleAction.TOGGLE_MODAL_ADD_CHILD, p),
  TOGGLE_MODAL_UPDATE: PREFIX + 'TOGGLE_MODAL_UPDATE',
  toggleModalUpdate: p => action(crmRoleAction.TOGGLE_MODAL_UPDATE, p),
  TOGGLE_MODAL_DELETE: PREFIX + 'TOGGLE_MODAL_DELETE',
  toggleModalDelete: p => action(crmRoleAction.TOGGLE_MODAL_DELETE, p),
  RESET_STATE: PREFIX + 'RESET_STATE',
  resetState: () => action(crmRoleAction.RESET_STATE),
  TOGGLE_MODAL_ADD_GROUP: PREFIX + 'TOGGLE_MODAL_ADD_GROUP',
  toggleModalAddGroup: p => action(crmRoleAction.TOGGLE_MODAL_ADD_GROUP, p),
  addGroupCrmRole: { ...createRequestTypes(PREFIX + 'ADD_GROUP_CRM_ROLE') },
  //saga watcher
  saga: {
    *watchAll() {
      const saga = crmRoleAction.saga;
      const items = [
        saga.watchGetCrmRoles,
        saga.watchGetCrmRolesByManageId,
        saga.watchAddCrmRole,
        saga.watchUpdateCrmRole,
        saga.watchDeleteCrmRole,
        saga.watchChangeStatusCrmRole
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetCrmRoles() {
      yield takeEvery(crmRoleAction.getCrmRoles.REQUEST, getCrmRoles);
    },

    *watchGetCrmRolesByManageId() {
      yield takeEvery(
        crmRoleAction.getCrmRolesByManageId.REQUEST,
        getCrmRolesByManageId
      );
    },

    *watchAddCrmRole() {
      yield takeEvery(crmRoleAction.addCrmRole.REQUEST, addCrmRole);
    },

    *watchUpdateCrmRole() {
      yield takeEvery(crmRoleAction.updateCrmRole.REQUEST, updateCrmRole);
    },

    *watchDeleteCrmRole() {
      yield takeEvery(crmRoleAction.deleteCrmRole.REQUEST, deleteCrmRole);
    },

    *watchChangeStatusCrmRole() {
      yield takeEvery(
        crmRoleAction.changeStatusCrmRole.REQUEST,
        changeStatusCrmRole
      );
    }
  }
};

const getCrmRoles = utilAction.bind(
  crmRoleAction.getCrmRoles,
  crmRoleService.getCrmRoles
);

const getCrmRolesByManageId = utilAction.bind(
  crmRoleAction.getCrmRolesByManageId,
  crmRoleService.getCrmRolesByManageId
);

const addCrmRole = utilAction.bind(
  crmRoleAction.addCrmRole,
  crmRoleService.addCrmRole
);

const updateCrmRole = utilAction.bind(
  crmRoleAction.updateCrmRole,
  crmRoleService.updateCrmRole
);

const deleteCrmRole = utilAction.bind(
  crmRoleAction.deleteCrmRole,
  crmRoleService.deleteCrmRole
);

const changeStatusCrmRole = utilAction.bind(
  crmRoleAction.changeStatusCrmRole,
  crmRoleService.changeStatus
);
