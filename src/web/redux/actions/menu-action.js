import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { menuServices } from 'services';

export const menuAction = {
  getMenu: { ...createRequestTypes('MENU_GET_MENU') },

  saga: {
    *watchAll() {
      const saga = menuAction.saga;
      const items = [saga.watchGetMenu];

      yield utilAction.watchAll(items);
    },

    *watchGetMenu() {
      yield takeEvery(menuAction.getMenu.REQUEST, getMenu);
    }
  }
};

const getMenu = utilAction.bind(menuAction.getMenu, menuServices.getMenu);
