import { useContext, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DropDown } from 'components/common';
import { LayoutType } from 'resources';
import { Button, Drawer, Tooltip } from '@mui/material';
import {
  LayoutButtonGroup,
  LayoutContext,
  LayoutTextEllipsis,
  Picker,
  avatar
} from '..';
import { useRouter } from 'next/router';
import { userAction } from 'redux/actions';
import IconButton from '@mui/material/IconButton';
import LoginIcon from '@mui/icons-material/Login';
import SettingsIcon from '@mui/icons-material/Settings';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';

export const ButtonGroup = () => {
  // Init.
  const dispatch = useDispatch();

  const router = useRouter();

  const { is_login, phone } = useSelector(state => state.user);

  const layoutContext = useContext(LayoutContext);

  const [open, setOpen] = useState(false);

  const toggleDrawer = () => {
    setOpen(!open);
  };

  // Effects.

  // Functions.
  const handleLogout = () => {
    dispatch(userAction.logout.request({}));
  };

  // Render.
  return (
    <LayoutButtonGroup>
      {layoutContext.browserWidth > 1024 && (
        <div style={{ flexGrow: 1 }}>
          <Tooltip title="Change layout setting">
            <IconButton color="primary" onClick={toggleDrawer}>
              <SettingsIcon />
            </IconButton>
          </Tooltip>

          <Drawer anchor="right" open={open} onClose={toggleDrawer}>
            <Picker onClick={toggleDrawer} />
          </Drawer>
        </div>
      )}

      {layoutContext.theme === LayoutType.horizontal && (
        <div style={{ display: 'flex', flexGrow: 4, height: '100%' }}>
          {!is_login && (
            <Tooltip title="Login" placement="bottom">
              <IconButton
                color="primary"
                component="span"
                onClick={() => router.push('/login')}
              >
                <LoginIcon />
              </IconButton>
            </Tooltip>
          )}

          {is_login && (
            <DropDown items={avatar} onClick={handleLogout}>
              <Button
                startIcon={<ManageAccountsIcon />}
                sx={{ paddingLeft: '32.5px', width: '100%' }}
              >
                <LayoutTextEllipsis>{phone}</LayoutTextEllipsis>
              </Button>
            </DropDown>
          )}
        </div>
      )}
    </LayoutButtonGroup>
  );
};
