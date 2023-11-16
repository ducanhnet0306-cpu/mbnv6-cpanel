import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { menuServices } from 'services';
import { action } from './util-action';

export const menuAction = {
  getMenu: { ...createRequestTypes('MENU_GET_MENU') },
  getMenusByParent: { ...createRequestTypes('MENU_GET_MENU_BY_PARENT') },
  addMenu: { ...createRequestTypes('MENU_ADD_MENU') },
  updateMenu: { ...createRequestTypes('MENU_UPDATE_MENU') },
  deleteMenu: { ...createRequestTypes('MENU_DELETE_MENU') },
  getMenuById: { ...createRequestTypes('MENU_GET_BY_ID') },
  changeStatus: { ...createRequestTypes('MENU_CHANGE_STATUS') },
  CLEAR_ALL_GET_MENUS: 'MENU_CLEAR_ALL_GET_MENUS',
  clearAllGetMenu: () => action(menuAction.CLEAR_ALL_GET_MENUS),
  CLEAR_MODIFY_MENU: 'MENU_CLEAR_MODIFY_MENU',
  clearModifyMenu: () => action(menuAction.CLEAR_MODIFY_MENU),
  clearCache: { ...createRequestTypes('MENU_CLEAR_CAHCE') },
  getMenuCpanelSelf: { ...createRequestTypes('MENU_GET_MENU_CPANEL_SEFT') },
  saga: {
    *watchAll() {
      const saga = menuAction.saga;
      const items = [
        saga.watchGetMenu,
        saga.watchGetMenusByParent,
        saga.watchAddMenu,
        saga.watchUpdateMenu,
        saga.watchDeleteMenu,
        saga.watchGetById,
        saga.watchChangeStatus,
        saga.watchClearCache,
        saga.watchGetMenuCpanelSelf
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetMenu() {
      yield takeEvery(menuAction.getMenu.REQUEST, getMenu);
    },

    *watchGetMenusByParent() {
      yield takeEvery(menuAction.getMenusByParent.REQUEST, getMenusByParent);
    },

    *watchAddMenu() {
      yield takeEvery(menuAction.addMenu.REQUEST, addMenu);
    },

    *watchUpdateMenu() {
      yield takeEvery(menuAction.updateMenu.REQUEST, updateMenu);
    },

    *watchDeleteMenu() {
      yield takeEvery(menuAction.deleteMenu.REQUEST, deleteMenu);
    },

    *watchGetById() {
      yield takeEvery(menuAction.getMenuById.REQUEST, getMenuById);
    },

    *watchChangeStatus() {
      yield takeEvery(menuAction.changeStatus.REQUEST, changeStatus);
    },

    *watchClearCache() {
      yield takeEvery(menuAction.clearCache.REQUEST, clearCache);
    },

    *watchGetMenuCpanelSelf() {
      yield takeEvery(menuAction.getMenuCpanelSelf.REQUEST, getMenuCpanelSelf);
    }
  }
};

const getMenu = utilAction.bind(menuAction.getMenu, menuServices.getMenu);

const getMenusByParent = utilAction.bind(
  menuAction.getMenusByParent,
  menuServices.getMenusByParent
);

const addMenu = utilAction.bind(menuAction.addMenu, menuServices.addMenu);

const updateMenu = utilAction.bind(
  menuAction.updateMenu,
  menuServices.updateMenu
);

const deleteMenu = utilAction.bind(
  menuAction.deleteMenu,
  menuServices.deleteMenu
);

const getMenuById = utilAction.bind(
  menuAction.getMenuById,
  menuServices.getMenuById
);

const changeStatus = utilAction.bind(
  menuAction.changeStatus,
  menuServices.changeStatus
);

const clearCache = utilAction.bind(
  menuAction.clearCache,
  menuServices.clearCache
);

const getMenuCpanelSelf = utilAction.bind(
  menuAction.getMenuCpanelSelf,
  menuServices.getMenuCpanelSelf
);
