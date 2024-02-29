import styled, { css } from 'styled-components';
import { HeightInputBase, BorderRadiusInput } from 'styles/form';

const { TextField, IconButton } = require('@mui/material');

export const CssContent = styled.div`
  display: flex;
  flex-direction: 'row';
  align-items: flex-end;
  justify-content: flex-end;
  ${({ isMobile }) =>
    isMobile &&
    css`
      align-items: center;
      justify-content: center;
      padding-left: 37px;
    `}
`;

export const CssTextField = styled(TextField)`
  border-color: #808089;
  ${HeightInputBase}
  position: relative;
  .MuiOutlinedInput-root {
    ${BorderRadiusInput}
    ${HeightInputBase}
    .MuiOutlinedInput-input {
      ${HeightInputBase}
      ${props => {
        switch (props.$cssInput) {
          case 'search':
            return css`
              padding-right: 35px;
            `;
        }
      }}
    }
  }
`;

export const CssIconButton = styled(IconButton)`
  position: absolute;
  right: 30px;
  ${({ isMobile }) =>
    isMobile &&
    css`
      position: relative;
      right: 35px;
    `}
`;
