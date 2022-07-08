import { useContext } from 'react';
import { LayoutType } from 'resources';
import { IconButton, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Link from 'next/link';
import { LayoutHeader, LogoWrapper, MenuIconWrapper } from './styles';
import { LayoutContext } from '../../context';
import { RightTopbar } from '../topbar/right-topbar';
import { useIsMobile } from 'hooks';

export const Header = ({ children, onClick }) => {
  const layoutContext = useContext(LayoutContext);
  const isMobile = useIsMobile();

  return (
    <LayoutHeader>
      {layoutContext.theme !== LayoutType.horizontal && (
        <MenuIconWrapper>
          <IconButton
            color="inherit"
            edge="start"
            sx={{ mr: 0.5, mb: 0.1 }}
            onClick={onClick}
          >
            <MenuIcon />
          </IconButton>

          {!isMobile && <Typography>Menu</Typography>}
        </MenuIconWrapper>
      )}

      <Link href="/" passHref>
        <LogoWrapper src="/images/logo.png" alt="logo" />
      </Link>

      {layoutContext.theme !== LayoutType.minimal && <>{children}</>}

      <RightTopbar />
    </LayoutHeader>
  );
};
