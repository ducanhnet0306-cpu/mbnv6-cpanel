import styled from 'styled-components';

export const MenuIconWrapper = styled('div')`
  margin-left: 17px;
  display: flex;
  align-items: center;
`;

export const LayoutHeader = styled.div`
  align-items: center;
  background-color: #ffffff;
  display: flex;
  flex-shrink: 0;
  height: 50px;
  width: 100%;
  box-shadow: 0px 1px 3px rgba(16, 24, 40, 0.1),
    0px 1px 2px -1px rgba(16, 24, 40, 0.1);
  z-index: 1;
`;

export const LayoutHeaderContent = styled.div`
  align-items: center;
  display: flex;
  flex-grow: 1;
  justify-content: space-around;
  height: 100%;
  width: 100%;
`;

export const LogoWrapper = styled('img')`
  cursor: pointer;
  height: 20px;
  width: 133.53px;
  margin-left: 8px;
`;
