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

export const UserSetting = () => {
  const dispatch = useDispatch();
  const { self } = useSelector(state => state.user);

  const handleLogout = () => {
    dispatch(userAction.logout.request({}));
  };

  return (
    <TopbarItemWrapper>
      <TopbarParentWrapper>
        <PersonIcon color="disabled" />
        <PhoneWrapper>{self.phone}</PhoneWrapper>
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
