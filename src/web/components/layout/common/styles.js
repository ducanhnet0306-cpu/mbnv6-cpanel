import { Collapse } from '@mui/material';
import styled, { css } from 'styled-components';
import { device } from 'styles/break-points';

const LayoutHorizontal = styled.div`
  display: flex;
  flex-direction: column;
  /* height: 100vh; */
`;

const LayoutMinimal = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
`;

const LayoutTextEllipsis = styled.p`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const LayoutVertical = styled.div`
  display: flex;
  flex-direction: column;
`;

const Main = styled.div`
  display: flex;
  /* flex-grow: 1; */
  max-height: calc(100% - 50px);
  width: 100%;
  position: absolute;
  top: 50px;
  bottom: 0;
`;

const MainContainer = styled.main`
  width: 100%;
  max-height: 100%;
  overflow: auto;
  background-color: #f9f9f9;
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 100%;
  overflow: auto;
  padding: 8px 20px 20px 20px;
  background-color: #f9f9f9;

  ${device.down.md`
    padding: 8px;
  `}
`;

const Text = styled.div`
  ${({ $line }) =>
    $line &&
    css`
      -webkit-line-clamp: ${$line} !important;
    `};
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
`;
//padding-left: ${(props) => (props.vertical ? "70px" : "10px")};

const CollapseWrapper = styled(Collapse)`
  background-color: #ffffff;
  height: 100%;
  z-index: 100;
  /* max-width: 256px; */
`;

export {
  CollapseWrapper,
  LayoutHorizontal,
  LayoutMinimal,
  LayoutTextEllipsis,
  LayoutVertical,
  Main,
  MainContent,
  MainContainer,
  Text
};
