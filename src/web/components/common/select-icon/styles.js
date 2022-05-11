import { autocompleteClasses, Popper } from '@mui/material';
import { styled as muiStyled } from '@mui/material/styles';
import styled from 'styled-components';

export const StyledPopper = muiStyled(Popper)({
  [`& .${autocompleteClasses.listbox}`]: {
    boxSizing: 'border-box',
    '& ul': {
      padding: 0,
      margin: 0
    }
  }
});

export const ListItemWrapper = styled('div')`
  display: flex;
  gap: 10px;
`;
