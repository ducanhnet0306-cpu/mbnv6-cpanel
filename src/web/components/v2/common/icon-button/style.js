import { IconButton } from '@mui/material';
import styled from 'styled-components';

export const CssIconButton = styled(IconButton)`
  padding: ${props => props.padding || '0px'};
  color: ${props => props.iconcolor || '#666666'};
  opacity: 0.8;
  &.MuiButtonBase-root:hover {
    background-color: transparent;
    opacity: 1;
  }
  svg {
    font-size: ${props => props.size || 21}px;
  }
`;
