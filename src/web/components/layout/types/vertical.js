import { useEffect, useRef, useState } from 'react';
import {
  CollapseWrapper,
  Header,
  LayoutVertical,
  Main,
  MainContent,
  Sidebar
} from '../common';
import GlobalStyle from 'styles/global-style';
import { useClickOutside, useIsMobile } from 'hooks';
import { layoutMainId } from '..';

export const VerticalLayout = ({ children, defaultOpen }) => {
  // Cờ đóng/mở sidebar.
  const [open, setOpen] = useState(defaultOpen);
  // Ở desktop sẽ k đóng hoàn toàn sidebar, mà hiển thị icon.
  const [minimal, setMinimal] = useState(false);
  // Cờ xác định sidebar được mở do hover khi đang đóng.
  const [toggleHover, setToggleHover] = useState(false);
  // Cờ xác định sidebar được đóng do click bên ngoài sidebar (kể cả button hamburger).
  const [closedByClickOutside, setClosedByClickOutside] = useState(false);

  const collapseRef = useRef(null);
  const clickOutsideCollapseCallback = () => {
    // Nếu là mobile và sidebar đang mở, thì đóng sidebar và bật cờ
    // closeByClickOutsided để biết hành động đóng sidebar do click bên ngoài sidebar.
    if (isMobile) {
      if (open) {
        setOpen(false);
        setClosedByClickOutside(true);
      } else {
        setClosedByClickOutside(false);
      }
    }
  };
  useClickOutside(collapseRef, clickOutsideCollapseCallback);

  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) {
      setOpen(false);
    }
  }, [location.pathname]);

  const toggleCollapse = () => {
    setOpen(!open);
  };

  const onExpanded = () => {
    setOpen(true);
    setMinimal(false);
  };

  const onCollapsed = () => {
    if (!isMobile) {
      setOpen(false);
      setMinimal(true);
    }
  };

  const onClickToggleSideBar = () => {
    if (isMobile) {
      if (!closedByClickOutside) {
        toggleCollapse();
      }
    } else {
      toggleCollapse();
    }
  };

  const onHover = () => {
    // Nếu đang đóng thì khi hover cần mở mà bật cờ toggleHover = true.
    if (!open) {
      setOpen(true);
      setToggleHover(true);
    }
  };

  const onOutHover = () => {
    // Nếu đang mở và "mở" do hover.
    if (open && toggleHover) {
      setOpen(false);
      setToggleHover(false);
    }
  };

  return (
    <>
      <GlobalStyle />
      <LayoutVertical>
        <Header onClick={onClickToggleSideBar} open={open} />
        <Main>
          <CollapseWrapper
            in={open}
            orientation="horizontal"
            collapsedSize={open ? '215px' : '0px'}
            timeout={100}
            onExited={onCollapsed}
            onEnter={onExpanded}
            ref={collapseRef}
            sx={isMobile ? { position: 'absolute' } : {}}
          >
            <Sidebar
              minimal={minimal}
              onHover={onHover}
              onOutHover={onOutHover}
            />
          </CollapseWrapper>
          <MainContent id={layoutMainId}>{children}</MainContent>
        </Main>
      </LayoutVertical>
    </>
  );
};
