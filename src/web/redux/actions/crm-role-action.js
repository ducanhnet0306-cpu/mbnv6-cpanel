import { takeEvery } from 'redux-saga/effects';
import { crmRoleService } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const crmRoleAction = {
  getCrmRoles: { ...createRequestTypes('CRM_ROLES_GET_CRM_ROLES') },

  CLEAN_MESSAGE: 'PROMOTIONS_CLEAN_MESSAGE',
  cleanMessage: () => action(crmRoleAction.CLEAN_MESSAGE),

  //saga watcher
  saga: {
    *watchAll() {
      const saga = crmRoleAction.saga;
      const items = [saga.watchGetCrmRoles];

      yield utilAction.watchAll(items);
    },

    *watchGetCrmRoles() {
      yield takeEvery(crmRoleAction.getCrmRoles.REQUEST, getCrmRoles);
    }
  }
};

const getCrmRoles = utilAction.bind(
  crmRoleAction.getCrmRoles,
  crmRoleService.getCrmRoles
);
