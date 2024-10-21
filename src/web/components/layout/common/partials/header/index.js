import { LayoutType } from 'resources';
import { IconButton } from '@mui/material';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import Link from 'next/link';
import { LayoutHeader, LogoWrapper, MenuIconWrapper } from './styles';
import { useLayoutContext } from '../../context';
import { RightTopbar } from '../topbar/right-topbar';

export const Header = ({ children, onClick, open }) => {
  const layoutContext = useLayoutContext();

  return (
    <LayoutHeader>
      {layoutContext.theme !== LayoutType.horizontal && (
        <MenuIconWrapper>
          <IconButton
            color="inherit"
            edge="start"
            sx={{ mb: 0.1, width: '35px', height: '35px' }}
            onClick={onClick}
          >
            <span style={{ marginTop: '4px' }}>
              {open ? (
                <KeyboardDoubleArrowLeftIcon />
              ) : (
                <KeyboardDoubleArrowRightIcon />
              )}
            </span>
          </IconButton>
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
