import { menuAction } from '../actions';

var Menu = function (menu, icon, subMenu = []) {
  return {
    menu: menu,
    icon: icon,
    subMenu: subMenu
  };
};

export const initialState = {
  getMenu: []
};

function menuReducer(state = initialState, action) {
  let { type, response } = action;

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
        Menu(x.name, x.url_icon, children[x.id] || [])
      );

      return {
        ...state,
        getMenu: menu
      };
    }

    default:
      return state;
  }
}

export default menuReducer;
