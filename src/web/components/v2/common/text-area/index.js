import { TextField } from '@mui/material';
import styled from 'styled-components';
import { BorderRadiusInput } from 'styles/form';

/**
 * TextField với mode multiline, hiển thị giống textare có resize.
 * @param {*} props props của `TextField`.
 * @returns `TextField`.
 */
const V2Textarea = props => <TextareaWrapper {...props} fullWidth multiline />;

V2Textarea.defaultProps = {
  minRows: 5
};

const TextareaWrapper = styled(TextField)`
  width: ${props => props.width || '300px'};
  & .MuiOutlinedInput-root {
    ${BorderRadiusInput}
  }
  & .MuiOutlinedInput-input {
    resize: both;
    width: ${props => props.width || '500px'};
  }
`;

export { V2Textarea };
