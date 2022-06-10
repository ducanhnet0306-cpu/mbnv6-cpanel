import {
  Header,
  LayoutHorizontal,
  Main,
  MainContainer,
  MainContent,
  TopBar
} from '../common';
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
          <MainContainer>
            <MainContent>{children}</MainContent>
          </MainContainer>
        </Main>
      </LayoutHorizontal>
    </>
  );
};
