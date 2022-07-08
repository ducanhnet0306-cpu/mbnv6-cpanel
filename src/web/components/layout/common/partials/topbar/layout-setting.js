import {
  RightSubmenuListWrapper,
  SettingWrapper,
  SubMenuItemWrapper,
  TopbarItemDivider,
  TopbarItemWrapper
} from './styles';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import VerticalSplitOutlinedIcon from '@mui/icons-material/VerticalSplitOutlined';
import HorizontalSplitOutlinedIcon from '@mui/icons-material/HorizontalSplitOutlined';
import { useContext } from 'react';
import { LayoutContext } from '../../context';
import { LayoutType } from 'resources';
import Link from 'next/link';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import { useIsMobile } from 'hooks';

export const LayoutSetting = () => {
  const layoutContext = useContext(LayoutContext);
  const isMobile = useIsMobile();

  return (
    <TopbarItemWrapper>
      <SettingWrapper>
        <SettingsIcon />
      </SettingWrapper>

      <RightSubmenuListWrapper className="sub-menu">
        {!isMobile && (
          <>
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

            <TopbarItemDivider />
          </>
        )}

        <Link href="/menus" passHref>
          <a>
            <SubMenuItemWrapper>
              <MenuBookOutlinedIcon />
              Mục lục
            </SubMenuItemWrapper>
          </a>
        </Link>
      </RightSubmenuListWrapper>
    </TopbarItemWrapper>
  );
};
