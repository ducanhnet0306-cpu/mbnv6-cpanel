import { menuAction } from 'redux/actions';
import { DEFAULT_MSG, getMuiIcon, getPageInfo, MSG_TYPES } from 'utils';

var Menu = function (menu, icon, subMenu = []) {
  return {
    menu: menu,
    icon: getMuiIcon(icon),
    subMenu: subMenu
  };
};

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
  modifyMenu: { loading: false, message: { ...DEFAULT_MSG } }
};

function menuReducer(state = initialState, action) {
  let { type, response, p } = action;

  switch (type) {
    case menuAction.getMenu.SUCCESS: {
      let temp = Object.values(response.menus);

      let parents = temp.filter(x => (x.parent_id === 0) & (x.id !== 0));

      let children = temp.reduce((accumulator, currentValue) => {
        let key = currentValue['parent_id'];

        if (key === 0) return accumulator;

        if (!accumulator[key]) {
          accumulator[key] = [];
        }

        accumulator[key].push(currentValue);

        return accumulator;
      }, {});

      let menu = parents.map(x =>
        Menu(x.name, x.icon_url, children[x.id] || [])
      );

      return {
        ...state,
        getMenu: menu,
        menuConfig: response.menus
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
          menus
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

    default:
      return state;
  }
}

export default menuReducer;
