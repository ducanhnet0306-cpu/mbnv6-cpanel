import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { userCpanelServices } from 'services';

export const userCpanelAction = {
  resetState: { type: 'USER_CPANEL_INIT' },
  getRoles: { ...createRequestTypes('USER_CPANEL_GET_ROLES') },
  getCpanels: { ...createRequestTypes('USER_CPANEL_GET_CPANELS') },
  deleteCpanel: {
    ...createRequestTypes('USER_CPANEL_DELETE_CPANEL')
  },
  addCpanel: { ...createRequestTypes('USER_CPANEL_ADD') },
  getCpanel: { ...createRequestTypes('USER_CPANEL_GET') },
  putCpanel: { ...createRequestTypes('USER_CPANEL_PUT') },

  checkPhone: { ...createRequestTypes('USER_CPANEL_CHECK_PHONE') },
  setStep: {
    type: 'USER_CPANEL_SET_STEP',
    run: p => ({ p, type: userCpanelAction.setStep.type })
  },
  manageTransfer: {
    ...createRequestTypes('USER_CPANEL_MOVE_ALL_MANAGED_USER')
  },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = userCpanelAction.saga;
      const items = [
        saga.watchgetRoles,
        saga.watchgetCpanels,
        saga.watchDeleteCpanel,
        saga.watchAddCpanel,
        saga.watchGetCpanel,
        saga.watchPutCpanel,
        saga.watchCheckPhone,
        saga.watchManageTransfer
      ];

      yield utilAction.watchAll(items);
    },

    *watchgetRoles() {
      yield takeEvery(userCpanelAction.getRoles.REQUEST, getRoles);
    },

    *watchgetCpanels() {
      yield takeEvery(userCpanelAction.getCpanels.REQUEST, getCpanels);
    },

    *watchDeleteCpanel() {
      yield takeEvery(userCpanelAction.deleteCpanel.REQUEST, deleteCpanel);
    },

    *watchAddCpanel() {
      yield takeEvery(userCpanelAction.addCpanel.REQUEST, addCpanel);
    },
    *watchGetCpanel() {
      yield takeEvery(userCpanelAction.getCpanel.REQUEST, getCpanel);
    },
    *watchPutCpanel() {
      yield takeEvery(userCpanelAction.putCpanel.REQUEST, putCpanel);
    },
    *watchCheckPhone() {
      yield takeEvery(userCpanelAction.checkPhone.REQUEST, checkPhone);
    },
    *watchManageTransfer() {
      yield takeEvery(userCpanelAction.manageTransfer.REQUEST, manageTransfer);
    }
  }
};

const getRoles = utilAction.bind(
  userCpanelAction.getRoles,
  userCpanelServices.getRoles
);

const getCpanels = utilAction.bind(
  userCpanelAction.getCpanels,
  userCpanelServices.getCpanels
);

const deleteCpanel = utilAction.bind(
  userCpanelAction.deleteCpanel,
  userCpanelServices.deleteCpanel
);

const addCpanel = utilAction.bind(
  userCpanelAction.addCpanel,
  userCpanelServices.addCpanel
);

const getCpanel = utilAction.bind(
  userCpanelAction.getCpanel,
  userCpanelServices.getCpanel
);

const putCpanel = utilAction.bind(
  userCpanelAction.putCpanel,
  userCpanelServices.putCpanel
);

const checkPhone = utilAction.bind(
  userCpanelAction.checkPhone,
  userCpanelServices.checkPhone
);

const manageTransfer = utilAction.bind(
  userCpanelAction.manageTransfer,
  userCpanelServices.manageTransfer
);
