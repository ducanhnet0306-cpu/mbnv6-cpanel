import { Select, TextField } from '@mui/material';
import styled from 'styled-components';
import { BorderRadiusInput, HeightInputBase } from 'styles/form';

export const CssSelect = styled(Select)`
  ${BorderRadiusInput}
  ${HeightInputBase}
`;

export const CssTextField = styled(TextField)`
  .MuiOutlinedInput-root {
    ${BorderRadiusInput}
    ${HeightInputBase}
  }
`;
