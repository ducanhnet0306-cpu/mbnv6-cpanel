import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DropDown } from 'components/common';
import { Button, Drawer, Tooltip } from '@mui/material';
import { LayoutPicker } from '../..';
import { userAction } from 'redux/actions';
import IconButton from '@mui/material/IconButton';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import PersonIcon from '@mui/icons-material/Person';
import { userSetting } from '../../data';
import { RightTopbarWrapper, SettingWrapper } from './styles';

export const RightTopbar = () => {
  // Init.
  const dispatch = useDispatch();

  const { self } = useSelector(state => state.user);

  const [open, setOpen] = useState(false);

  const toggleDrawer = () => {
    setOpen(!open);
  };

  // Functions.
  const handleLogout = () => {
    dispatch(userAction.logout.request({}));
  };

  // Render.
  return (
    <RightTopbarWrapper>
      <SettingWrapper>
        <Tooltip title="Thay đổi bố cục">
          <IconButton color="primary" onClick={toggleDrawer}>
            <SettingsIcon />
          </IconButton>
        </Tooltip>
      </SettingWrapper>

      <Drawer anchor="right" open={open} onClose={toggleDrawer}>
        <LayoutPicker onClick={toggleDrawer} />
      </Drawer>

      <DropDown items={userSetting} onClick={handleLogout}>
        <Button startIcon={<PersonIcon color="disabled" />}>
          {self.phone}
        </Button>
      </DropDown>
    </RightTopbarWrapper>
  );
};
