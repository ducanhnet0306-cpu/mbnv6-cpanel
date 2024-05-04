import { Stack } from '@mui/material';
import Button from '@mui/material/Button';
import styled, { css } from 'styled-components';

const $colorText = '#000000';

export const ImageWrapperListing = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  > a {
    max-width: 100%;
    height: 100%;
  }
  height: 100px;
  width: 100px;
`;

export const ImageListing = styled.img`
  max-width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
`;

export const CssText = styled.div`
  color: #6cabff;
  width: 200px;
  overflow-wrap: break-word;

  ${({ isMobile }) =>
    isMobile &&
    css`
      width: 120px;
    `}
`;

export const CssTitle = styled.h2`
  font-size: 16px;
  color: $colorText;
  font-weight: bold;

  ${({ top }) =>
    top &&
    css`
      margin-top: 16px;
    `}
`;
export const CssSubTitle = styled.h2`
  font-size: 14px;
  color: $colorText;
  font-weight: bold;
`;

export const CssContentTitle = styled.div`
  display: flex;
  flex-direction: row;
  padding-bottom: 4px;
`;

export const CssToError = styled.button`
  margin-left: 4px;
  text-decoration: underline;
  color: #1f7cf7;
  cursor: pointer;
  background-color: transparent;
  ${({ reApproved }) =>
    reApproved &&
    css`
      color: green;
    `}
`;

export const CssButtonConform = styled(Button)`
  padding: 8px 16px;
  border-radius: 8px;
  border-width: 1px;
  border-color: #000000;
  background-color: #ffffff;
  color: #000000;
  font-weight: bold;
  font-size: 14px;
  height: 36px;
  width: 130px;
  margin-top: 8px;
  text-transform: capitalize;
  &.MuiButton-root:hover {
    border-width: 1px;
    background-color: #ffffff;
    color: #000000;
    border-color: #000000;
  }
`;

export const CssStackError = styled(Stack)`
  background-color: #ffe9e9;
  border-radius: 8px;
  border-color: transparent;
  padding: 8px;
  margin-bottom: 4px;
  p {
    font-size: 12px;
    font-weight: bold;
  }
  span {
    font-size: 12px;
  }
`;

export const CssTittle = styled.div`
  font-size: 12px;
  color: #000000;
  font-weight: bold;
  padding-left: 8px;
`;

export const CssContentInfo = styled.div`
  display: flex;
  flex-direction: row;
  position: relative;
  align-items: center;
  height: 100%;

  ${({ selected }) =>
    selected &&
    css`
      ::before {
        position: absolute;
        content: '';
        background-color: #1f7cf7;
        width: 4px;
        height: 100%;
        display: block;
        float: left;
        left: -19px;
        border-top-right-radius: 4px;
        border-bottom-right-radius: 4px;
      }
    `};
`;

export const CssContentExperience = styled(Stack)`
  :first-of-type {
    position: relative;
    width: 100%;
    ::after {
      margin: 16px 0;
      position: relative;
      content: '';
      background-color: #c6c0c0;
      width: 98%;
      left: 10px;
      height: 0.5px;
    }
  }
  & :last-of-type {
    ::after {
      margin: 0;
      position: relative;
      content: '';
      height: 0px;
    }
  }
`;

export const PhoneContent = styled.span`
  color: #6cabff;
`;

export const WarperTitle = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  > span {
    font-weight: 400;
    font-size: 14px;
    color: #084ab9;
    cursor: pointer;
  }
`;
