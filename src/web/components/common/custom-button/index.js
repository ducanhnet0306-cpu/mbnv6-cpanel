import { Button, ThemeProvider } from '@mui/material';
import PropTypes from 'prop-types';
import { buttonTheme } from './button-theme';

function CustomButton({ type, theme, content, onClick, disabled }) {
  return (
    <ThemeProvider theme={buttonTheme[theme]}>
      <Button type={type} onClick={onClick} disabled={disabled}>
        {content}
      </Button>
    </ThemeProvider>
  );
}

CustomButton.propTypes = {
  theme: PropTypes.string,
  type: PropTypes.string,
  content: PropTypes.any,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  startIcon: PropTypes.any
};
CustomButton.defaultProps = {
  theme: 'popular',
  type: 'button',
  content: 'Button Text',
  onChange: () => void 0,
  disabled: false,
  startIcon: undefined
};
export default CustomButton;
