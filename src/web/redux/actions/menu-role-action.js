import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { menuRoleServices } from 'services';

export const menuRoleAction = {
  getStatusUsingMenuByRole: {
    ...createRequestTypes('MENU_ROLE_GET_STATUS_USING_MENU')
  },
  updateStatusUsingMenuByRole: {
    ...createRequestTypes('MENU_ROLE_UPDATE_STATUS_USING_MENU')
  },
  CLEAN_MESSAGE_UPDATE: 'MENU_ROLE_CLEAN_MESSAGE_UPDATE_STATUS_USING_MENU',
  cleanMessageUpdate: () => action(menuRoleAction.CLEAN_MESSAGE_UPDATE),
  CLEAN_MESSAGE: 'MENU_ROLE_CLEAN_MESSAGE',
  cleanMessage: () => action(menuRoleAction.CLEAN_MESSAGE),
  saga: {
    *watchAll() {
      const saga = menuRoleAction.saga;
      const items = [saga.watchGetStatus, saga.watchUpdateStatus];
      yield utilAction.watchAll(items);
    },
    *watchGetStatus() {
      yield takeEvery(
        menuRoleAction.getStatusUsingMenuByRole.REQUEST,
        getStatusUsingMenuByRole
      );
    },
    *watchUpdateStatus() {
      yield takeEvery(
        menuRoleAction.updateStatusUsingMenuByRole.REQUEST,
        updateStatusUsingMenuByRole
      );
    }
  }
};

const getStatusUsingMenuByRole = utilAction.bind(
  menuRoleAction.getStatusUsingMenuByRole,
  menuRoleServices.getStatusUsingMenu
);

const updateStatusUsingMenuByRole = utilAction.bind(
  menuRoleAction.updateStatusUsingMenuByRole,
  menuRoleServices.updateStatusUsingMenu
);
