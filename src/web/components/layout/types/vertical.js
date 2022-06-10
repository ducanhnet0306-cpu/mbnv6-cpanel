import { useEffect, useState } from 'react';
import {
  Header,
  LayoutVertical,
  Main,
  MainContainer,
  MainContent,
  Sidebar
} from '../common';
import GlobalStyle from 'styles/global-style';
import { Collapse } from '@mui/material';

export const VerticalLayout = ({ children, defaultOpen }) => {
  const [open, setOpen] = useState(defaultOpen);
  const [minimal, setMinimal] = useState(!defaultOpen);
  const [firstRender, setFirstRender] = useState(true);
  const [toggleHover, setToggleHover] = useState(false);

  useEffect(() => {
    if (firstRender === false) {
      toggleCollapse();
    } else {
      setFirstRender(false);
    }
  }, [defaultOpen]);

  const toggleCollapse = () => {
    setOpen(!open);
  };

  const onCollapsed = () => {
    setMinimal(!minimal);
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
        <Header onClick={toggleCollapse} />
        <Main>
          <Collapse
            in={open}
            orientation="horizontal"
            collapsedSize={open ? '256px' : '80px'}
            timeout={100}
            onExited={onCollapsed}
            onEnter={onCollapsed}
            sx={{ backgroundColor: '#FFFFFF' }}
          >
            <Sidebar
              minimal={minimal}
              onHover={onHover}
              onOutHover={onOutHover}
            />
          </Collapse>
          <MainContainer>
            <MainContent>{children}</MainContent>
          </MainContainer>
        </Main>
      </LayoutVertical>
    </>
  );
};
