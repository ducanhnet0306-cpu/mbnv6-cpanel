import { useContext } from 'react';
import { useSelector } from 'react-redux';
import { LayoutContext } from '../../context';
import { LayoutTopbar } from './styles';
import { TopbarItem } from './topbar-item';

export const TopBar = () => {
  const { selectedMenu } = useContext(LayoutContext);

  const { getMenuCpanelSelf: menus } = useSelector(state => state.menu);

  return (
    <LayoutTopbar>
      {menus.map(menu => (
        <TopbarItem
          key={menu.id}
          name={menu.name}
          items={menu.subMenu}
          selected={selectedMenu?.parent_id === menu.id}
          subItemSelectedId={selectedMenu?.id}
        />
      ))}
    </LayoutTopbar>
  );
};
