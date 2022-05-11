import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Button,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip
} from '@mui/material';
import { CustomAccordion } from 'components/common';
import {
  LayoutSideBar,
  LayoutSideBarHeader,
  LayoutSideBarContent,
  LayoutTextEllipsis,
  data
} from '..';
import { useRouter } from 'next/router';
import { userAction } from 'redux/actions';
import LogoutIcon from '@mui/icons-material/Logout';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import { resources } from 'resources';
import { ICON_COLOR } from 'utils';
import Link from 'next/link';

export const SideBar = () => {
  // Init.
  const dispatch = useDispatch();

  const router = useRouter();

  const { is_login, phone } = useSelector(state => state.user);

  const [expanded, setExpanded] = useState('');

  const handleChange = panel => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  // Effects.

  // Functions.
  const handleLogout = () => {
    dispatch(userAction.logout.request({}));
  };

  // Render.
  return (
    <LayoutSideBar>
      <LayoutSideBarHeader>
        {is_login && (
          <Button
            startIcon={<ManageAccountsIcon />}
            sx={{ paddingLeft: '32.5px', width: '100%' }}
          >
            <LayoutTextEllipsis>{phone}</LayoutTextEllipsis>
          </Button>
        )}
      </LayoutSideBarHeader>

      <Divider />

      <LayoutSideBarContent>
        {data().map((x, index) => (
          <CustomAccordion
            expanded={expanded === x.menu}
            group={x.menu}
            icon={x.icon}
            items={x.subMenu}
            key={'sidebar-' + index}
            onChange={handleChange(x.menu)}
          />
        ))}
      </LayoutSideBarContent>

      <Divider />

      <List>
        <ListItem>
          <Link href={'/menus'} passHref>
            <ListItemButton>
              <ListItemIcon>
                <MenuBookOutlined color={ICON_COLOR} />
              </ListItemIcon>
              <ListItemText primary={resources.menu.pageTitle} />
            </ListItemButton>
          </Link>
        </ListItem>

        <ListItem>
          <Link href={'/menus'} passHref>
            <Tooltip title="Logout" placement="right">
              <ListItemButton onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon color="warning" />
                </ListItemIcon>
                <ListItemText primary={resources.auth.logout} />
              </ListItemButton>
            </Tooltip>
          </Link>
        </ListItem>
      </List>
    </LayoutSideBar>
  );
};
