import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Button, Divider, IconButton, Tooltip } from '@mui/material';
import { CustomAccordion } from 'components/common';
import {
  LayoutSideBar,
  LayoutSideBarHeader,
  LayoutSideBarContent,
  LayoutTextEllipsis,
  data
} from '..';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';

export const SideBar = ({ width }) => {
  const { is_login } = useSelector(state => state.user);

  const [expanded, setExpanded] = useState('');

  const handleChange = panel => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  return (
    <LayoutSideBar>
      <LayoutSideBarHeader>
        <Button
          startIcon={<ManageAccountsIcon />}
          sx={{ paddingLeft: '32.5px', width: '100%' }}
        >
          <LayoutTextEllipsis>admin@muaban.net</LayoutTextEllipsis>
        </Button>
      </LayoutSideBarHeader>

      <Divider />

      <LayoutSideBarContent>
        {data.map((x, index) => (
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

      {!is_login && (
        <Tooltip title="Login" placement="bottom">
          <IconButton color="primary" component="span">
            <LoginIcon />
          </IconButton>
        </Tooltip>
      )}

      {is_login && (
        <Tooltip title="Logout" placement="bottom">
          <IconButton color="warning" component="span">
            <LogoutIcon />
          </IconButton>
        </Tooltip>
      )}
    </LayoutSideBar>
  );
};
