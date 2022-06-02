import { RightTopbarWrapper } from './styles';
import { LayoutSetting } from './layout-setting';
import { UserSetting } from './user-setting';

export const RightTopbar = () => (
  <RightTopbarWrapper>
    <LayoutSetting />
    <UserSetting />
  </RightTopbarWrapper>
);
