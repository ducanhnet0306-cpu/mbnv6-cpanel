import styled, { css } from 'styled-components';
import { HeightInputBase, BorderRadiusInput } from 'styles/form';

const { TextField, IconButton } = require('@mui/material');

export const CssContent = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  justify-content: flex-end;
  ${({ isMobile }) =>
    isMobile &&
    css`
      align-items: center;
      justify-content: center;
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
      padding-right: 30px;
      ${props => {
        switch (props.$cssInput) {
          case 'search':
            return css`
              padding-right: 35px;
            `;
        }
      }};
    }
  }
`;

export const CssIconButton = styled(IconButton)`
  position: relative;
  right: 38px;
  .MuiButtonBase-root {
    &:hover,
    &:focus {
      background-color: transparent;
    }
  }
`;
