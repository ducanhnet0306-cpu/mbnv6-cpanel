import React from 'react';
import styled from 'styled-components';
import { MainContent } from '../common';
import GlobalStyle from '../../styles/global-style';

export const Main = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
`;

export const LeftSideBar = styled.div`
  display: flex;
  flex-direction: column;
  flex-basis: 200px;
`;

export const Layout = ({ children }) => {
  return (
    <>
      <GlobalStyle />
      <Main>
        <LeftSideBar>LeftSideBar</LeftSideBar>
        <MainContent>
          {children}
        </MainContent>
      </Main>
    </>
  )
}