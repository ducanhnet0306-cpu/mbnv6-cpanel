import styled, { css } from 'styled-components';
import Radio from '@mui/material/Radio';

export const ContentField = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;

  .title {
    color: #000000;
    font-size: 14px;
    font-weight: 700;
    line-height: 150%;
    margin-bottom: 8px;
  }
  > .MuiFormGroup-root {
    width: ${props => `${props.width}px` || 'auto'};
    display: flex;
    flex-direction: row;
    gap: 8px;
    position: relative;
    left: 10px;
    flex-wrap: wrap;
    label {
      width: auto;
    }
  }
`;

export const WrapperGroup = styled.div`
  display: flex;
  flex-direction: row;
`;

export const CssRadio = styled(Radio)`
  &.MuiRadio-root {
    display: none;
  }
  ~ span {
    cursor: pointer;
    background: rgb(244, 243, 246);
    width: fit-content;
    padding: 4px 16px;
    border-radius: 16px;
    font-size: 14px;
    font-weight: 400;
    line-height: 21px;
    pointer-events: all;
    &:hover {
      background: rgb(237, 248, 252);
      color: rgb(8, 74, 185);
    }
  }
  &.Mui-checked {
    display: none;
    color: blue;
    ~ span {
      background: rgb(237, 248, 252);
      color: rgb(8, 74, 185);
    }
  }

  .MuiTypography-root {
    color: red;
  }
`;
