import { useEffect, useState } from 'react';
import { Header, LayoutVertical, Main, MainContent, Sidebar } from '../common';
import GlobalStyle from 'styles/global-style';
import { Collapse } from '@mui/material';

export const VerticalLayout = ({ children, defaultOpen, selectedMenu }) => {
  const [open, setOpen] = useState(defaultOpen);
  const [minimal, setMinimal] = useState(!defaultOpen);
  const [firstRender, setFirstRender] = useState(true);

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

  return (
    <>
      <GlobalStyle />
      <LayoutVertical>
        <Header onClick={toggleCollapse} />
        <Main>
          <Collapse
            in={open}
            orientation="horizontal"
            collapsedSize={80}
            timeout={300}
            onExited={onCollapsed}
            onEnter={onCollapsed}
          >
            <Sidebar minimal={minimal} selectedMenu={selectedMenu} />
          </Collapse>
          <MainContent>{children}</MainContent>
        </Main>
      </LayoutVertical>
    </>
  );
};
