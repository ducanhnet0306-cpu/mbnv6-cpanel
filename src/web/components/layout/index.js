import GlobalStyle from '../../styles/global-style';
import { MainContent } from '../common';
import React from 'react';
import styled from 'styled-components';

export const Main = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
  width: 100%;
`;

export const LeftSideBar = styled.div`
  display: flex;
  flex-basis: 200px;
  flex-direction: column;
`;

export const Layout = ({ children }) => {
  return (
    <>
      <GlobalStyle />
      <Main>
        <LeftSideBar>LeftSideBar</LeftSideBar>
        <MainContent>{children}</MainContent>
      </Main>
    </>
  );
};
