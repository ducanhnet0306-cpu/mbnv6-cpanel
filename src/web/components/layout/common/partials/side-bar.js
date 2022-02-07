import { useState } from 'react';
import { Avatar, Button, Divider, IconButton } from '@mui/material';
import { CustomAccordion, DropDown } from 'components/common';
import {
  LayoutSideBar,
  LayoutSideBarHeader,
  LayoutSideBarContent,
  LayoutTextEllipsis,
  avatar,
  data
} from '..';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';

export const SideBar = ({ width }) => {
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

      <IconButton color="primary" component="span">
        <LoginIcon />
      </IconButton>

      <IconButton color="success" component="span">
        <LogoutIcon />
      </IconButton>
    </LayoutSideBar>
  );
};
