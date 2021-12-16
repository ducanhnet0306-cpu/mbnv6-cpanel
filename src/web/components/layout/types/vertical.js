import { useState } from 'react';
import { Collapse } from 'components/common';
import { Header, LayoutVertical, Main, MainContent, SideBar } from '../common';
import GlobalStyle from 'styles/global-style';

export const VerticalLayout = ({ children }) => {
  const [collapse, setCollapse] = useState(false);

  const toggleCollapse = () => {
    setCollapse(!collapse);
  };

  return (
    <>
      <GlobalStyle />
      <LayoutVertical>
        <Header onClick={toggleCollapse} />
        <Main>
          <Collapse
            collapse={collapse}
            minWidth="57px"
            maxWidth="250px"
            isVertical
          >
            <SideBar />
          </Collapse>
          <MainContent vertical={true}>{children}</MainContent>
        </Main>
      </LayoutVertical>
    </>
  );
};
