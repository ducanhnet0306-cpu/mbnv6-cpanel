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
          <MainContent>{children}</MainContent>
        </Main>
      </LayoutHorizontal>
    </>
  );
};
