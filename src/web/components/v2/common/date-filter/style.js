import { Select, TextField } from '@mui/material';
import styled from 'styled-components';
import { BorderRadiusInput } from 'styles/form';

export const CssSelect = styled(Select)`
  ${BorderRadiusInput}
`;

export const CssTextField = styled(TextField)`
  .MuiOutlinedInput-root {
    ${BorderRadiusInput}
  }
`;
