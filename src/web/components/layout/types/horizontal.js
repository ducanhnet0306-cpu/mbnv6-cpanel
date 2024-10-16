import { layoutMainId } from '..';
import { Header, LayoutHorizontal, Main, MainContent, TopBar } from '../common';
import GlobalStyle from 'styles/global-style';

export const HorizontalLayout = ({ children }) => {
  return (
    <>
      <GlobalStyle />
      <LayoutHorizontal>
        <Header>
          <TopBar />
        </Header>
        <Main>
          <MainContent id={layoutMainId}>{children}</MainContent>
        </Main>
      </LayoutHorizontal>
    </>
  );
};
