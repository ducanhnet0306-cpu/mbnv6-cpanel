import { useContext, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { LayoutContext } from '../../context';
import { SidebarItem } from './sidebar-item';
import { LayoutSideBar } from './styles';

export const Sidebar = ({ minimal }) => {
  const { selectedMenu } = useContext(LayoutContext);
  const { getMenu: menus } = useSelector(state => state.menu);

  const [expandedId, setExpandedId] = useState('');

  useEffect(() => {
    if (selectedMenu) {
      setExpandedId(selectedMenu.parent_id);
    }
  }, [selectedMenu]);

  const handleChange = panel => (event, newExpanded) => {
    setExpandedId(newExpanded ? panel : false);
  };

  // Render.
  return (
    <LayoutSideBar minimal={minimal}>
      {menus.map(menu => (
        <SidebarItem
          key={menu.id}
          minimal={minimal}
          selected={selectedMenu?.parent_id === menu.id}
          expanded={expandedId === menu.id}
          name={menu.name}
          icon={menu.icon}
          items={menu.subMenu}
          subItemSelectedId={selectedMenu?.id}
          onChange={handleChange(menu.id)}
        />
      ))}
    </LayoutSideBar>
  );
};
