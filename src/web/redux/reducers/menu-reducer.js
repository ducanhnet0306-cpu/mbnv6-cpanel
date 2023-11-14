import { menuAction } from 'redux/actions';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

export const initialState = {
  getMenu: [],
  menuConfig: null,
  getMenusByParent: {
    loading: false,
    menus: [],
    pageCount: 0,
    message: { ...DEFAULT_MSG }
  },
  clearCache: { ...DEFAULT_MSG },
  deleteMenu: { ...DEFAULT_MSG },
  changeStatus: { ...DEFAULT_MSG },
  getMenuById: { menu: null, message: { ...DEFAULT_MSG } },
  modifyMenu: { loading: false, message: { ...DEFAULT_MSG } },
  getMenuCpanelSelf: []
};

function menuReducer(state = initialState, action) {
  const { type, response, p } = action;

  switch (type) {
    case menuAction.getMenu.SUCCESS: {
      const menus = response.menus;
      const parentIds = menus['0'].childs || [];
      const parents = [];

      parentIds.forEach(id => {
        const parent = menus[id];
        if (parent) {
          const subMenu = [];
          if (parent.childs) {
            parent.childs.forEach(childId => {
              const child = menus[childId];
              if (child) {
                subMenu.push(child);
              }
            });
          }

          parents.push({
            id: parent.id,
            name: parent.name,
            icon: parent.icon_url,
            subMenu
          });
        }
      });

      return {
        ...state,
        getMenu: parents,
        menuConfig: menus
      };
    }

    // Clear state.
    case menuAction.CLEAR_ALL_GET_MENUS:
      return {
        ...state,
        getMenusByParent: {
          loading: false,
          menus: [],
          pageCount: 0,
          message: { ...DEFAULT_MSG }
        },
        deleteMenu: { ...DEFAULT_MSG },
        changeStatus: { ...DEFAULT_MSG },
        clearCache: { ...DEFAULT_MSG }
      };

    case menuAction.CLEAR_MODIFY_MENU:
      return {
        ...state,
        modifyMenu: { loading: false, message: { ...DEFAULT_MSG } },
        getMenuById: { menu: null, message: { ...DEFAULT_MSG } }
      };

    // Get menus by parent.
    case menuAction.getMenusByParent.REQUEST:
      return {
        ...state,
        getMenusByParent: {
          loading: true,
          menus: [],
          pageCount: 0,
          message: { ...DEFAULT_MSG }
        }
      };
    case menuAction.getMenusByParent.SUCCESS:
      // Add 'index' property.
      const { total, items } = response;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const menus = items.map((menu, index) => ({
        ...menu,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getMenusByParent: {
          ...state.getMenusByParent,
          ...pageInfo,
          loading: false,
          menus,
          total
        }
      };
    case menuAction.getMenusByParent.FAILURE:
      return {
        ...state,
        getMenusByParent: {
          ...state.getMenusByParent,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Delete.
    case menuAction.deleteMenu.REQUEST:
      return { ...state, deleteMenu: { ...DEFAULT_MSG } };
    case menuAction.deleteMenu.SUCCESS:
      return {
        ...state,
        deleteMenu: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    case menuAction.deleteMenu.FAILURE:
      return {
        ...state,
        deleteMenu: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Change status.
    case menuAction.changeStatus.REQUEST:
      return { ...state, changeStatus: { ...DEFAULT_MSG } };
    case menuAction.changeStatus.SUCCESS:
      return {
        ...state,
        changeStatus: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    case menuAction.changeStatus.FAILURE:
      return {
        ...state,
        changeStatus: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Get detail.
    case menuAction.getMenuById.REQUEST:
      return {
        ...state,
        getMenuById: { menu: null, message: { ...DEFAULT_MSG } }
      };
    case menuAction.getMenuById.SUCCESS:
      return {
        ...state,
        getMenuById: { ...state.getMenuById, menu: response }
      };
    case menuAction.getMenuById.FAILURE:
      return {
        ...state,
        getMenuById: {
          ...state.getMenuById,
          message: { type: MSG_TYPES.ERROR, content: action.error?.menu }
        }
      };

    // Modify (Add/Update).
    case menuAction.addMenu.REQUEST:
    case menuAction.updateMenu.REQUEST:
      return {
        ...state,
        modifyMenu: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case menuAction.addMenu.SUCCESS:
      return {
        ...state,
        modifyMenu: {
          id: response.id,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case menuAction.updateMenu.SUCCESS:
      return {
        ...state,
        modifyMenu: {
          ...state.modifyMenu,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case menuAction.addMenu.FAILURE:
    case menuAction.updateMenu.FAILURE:
      return {
        ...state,
        modifyMenu: {
          ...state.modifyMenu,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear cache.
    case menuAction.clearCache.REQUEST:
      return { ...state, clearCache: { ...DEFAULT_MSG } };
    case menuAction.clearCache.SUCCESS:
      return {
        ...state,
        clearCache: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    case menuAction.clearCache.FAILURE:
      return {
        ...state,
        clearCache: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    case menuAction.getMenuCpanelSelf.SUCCESS: {
      const menus = response.menus;
      const parentIds = menus['0'].childs || [];
      const parents = [];

      parentIds.forEach(id => {
        const parent = menus[id];
        if (parent) {
          const subMenu = [];
          if (parent.childs) {
            parent.childs.forEach(childId => {
              const child = menus[childId];
              if (child) {
                subMenu.push(child);
              }
            });
          }

          parents.push({
            id: parent.id,
            name: parent.name,
            icon: parent.icon_url,
            subMenu
          });
        }
      });

      return {
        ...state,
        getMenuCpanelSelf: parents,
        menuConfig: menus
      };
    }
    default:
      return state;
  }
}

export default menuReducer;
