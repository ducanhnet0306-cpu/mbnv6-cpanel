import { TextField } from '@mui/material';
import { forwardRef } from 'react';
import styled from 'styled-components';

/**
 * TextField với mode multiline, hiển thị giống textare có resize.
 * @param {*} props props của `TextField`.
 * @returns `TextField`.
 */
export const Textarea = forwardRef((props, ref) => (
  <TextareaWrapper {...props} ref={ref} fullWidth multiline />
));

Textarea.defaultProps = {
  minRows: 5
};

Textarea.name = 'Textarea';

const TextareaWrapper = styled(TextField)`
  width: ${props => props.width || '300px'};
  & .MuiOutlinedInput-input {
    resize: both;
    width: ${props => props.width || '500px'};
  }
`;
