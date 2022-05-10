import { DropDown } from 'components/common';
import { LayoutNavBar, data } from '..';
import { MenuItemWrapper } from './styles';

export const NavBar = () => {
  return (
    <LayoutNavBar>
      {data().map((x, index) => (
        <DropDown key={'navbar-' + index} items={x.subMenu}>
          <MenuItemWrapper>
            {x.icon}
            {x.menu}
          </MenuItemWrapper>
        </DropDown>
      ))}
    </LayoutNavBar>
  );
};
