import {
  RightSubmenuListWrapper,
  SettingWrapper,
  SubMenuItemWrapper,
  TopbarItemWrapper
} from './styles';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import VerticalSplitOutlinedIcon from '@mui/icons-material/VerticalSplitOutlined';
import HorizontalSplitOutlinedIcon from '@mui/icons-material/HorizontalSplitOutlined';
import { useContext } from 'react';
import { LayoutContext } from '../../context';
import { LayoutType } from 'resources';

export const LayoutSetting = () => {
  const layoutContext = useContext(LayoutContext);

  return (
    <TopbarItemWrapper>
      <SettingWrapper>
        <SettingsIcon />
      </SettingWrapper>

      <RightSubmenuListWrapper className="sub-menu">
        <SubMenuItemWrapper
          selected={layoutContext.theme === LayoutType.horizontal}
          onClick={() => layoutContext.changeTheme(LayoutType.horizontal)}
        >
          <HorizontalSplitOutlinedIcon />
          Menu ngang
        </SubMenuItemWrapper>

        <SubMenuItemWrapper
          selected={layoutContext.theme === LayoutType.vertical}
          onClick={() => layoutContext.changeTheme(LayoutType.vertical)}
        >
          <VerticalSplitOutlinedIcon />
          Menu dọc
        </SubMenuItemWrapper>
      </RightSubmenuListWrapper>
    </TopbarItemWrapper>
  );
};
