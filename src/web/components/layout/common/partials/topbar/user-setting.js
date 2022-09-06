import {
  PhoneWrapper,
  RightSubmenuListWrapper,
  SubMenuItemWrapper,
  TopbarItemWrapper,
  TopbarParentWrapper
} from './styles';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import { useDispatch, useSelector } from 'react-redux';
import { userAction } from 'redux/actions';
import { useMediaQuery } from '@mui/material';
import { DeviceWidth } from 'utils';

export const UserSetting = () => {
  const dispatch = useDispatch();
  const { self } = useSelector(state => state.user);

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  const handleLogout = () => {
    dispatch(userAction.logout.request({}));
  };

  return (
    <TopbarItemWrapper>
      <TopbarParentWrapper>
        <PersonIcon color="disabled" />
        {!isMobile ? <PhoneWrapper>{self.phone}</PhoneWrapper> : ''}
      </TopbarParentWrapper>

      <RightSubmenuListWrapper className="sub-menu">
        <SubMenuItemWrapper onClick={handleLogout}>
          <LogoutIcon />
          Đăng xuất
        </SubMenuItemWrapper>
      </RightSubmenuListWrapper>
    </TopbarItemWrapper>
  );
};
